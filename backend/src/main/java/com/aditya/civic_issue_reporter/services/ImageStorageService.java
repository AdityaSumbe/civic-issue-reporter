package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.dto.ImageUploadResponse;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

@Service
public class ImageStorageService {

    private static final long MAX_FILE_SIZE =
            5L * 1024 * 1024;

    private static final long MAX_PIXELS =
            20_000_000L;

    private static final String IMAGE_PREFIX =
            "/api/images/";

    private final Path uploadDirectory;

    public ImageStorageService(
            @Value("${app.storage.upload-dir}")
            String uploadDirectory) {

        this.uploadDirectory = Path.of(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.uploadDirectory);
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not initialize image storage",
                    exception
            );
        }
    }

    // ================= UPLOAD IMAGE =================

    public ImageUploadResponse storeImage(
            MultipartFile file,
            Long userId) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException(
                    "Image file is required"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException(
                    "Image size must not exceed 5 MB"
            );
        }

        BufferedImage image;
        String format;

        // Validate actual image content

        try (InputStream input = file.getInputStream();
             ImageInputStream imageInput =
                     ImageIO.createImageInputStream(input)) {

            if (imageInput == null) {
                throw new BadRequestException(
                        "Invalid image file"
                );
            }

            Iterator<ImageReader> readers =
                    ImageIO.getImageReaders(imageInput);

            if (!readers.hasNext()) {
                throw new BadRequestException(
                        "Unsupported or invalid image format"
                );
            }

            ImageReader reader = readers.next();

            try {

                reader.setInput(imageInput, true, true);

                format = reader.getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (!format.equals("jpeg")
                        && !format.equals("jpg")
                        && !format.equals("png")) {

                    throw new BadRequestException(
                            "Only JPEG and PNG images are supported"
                    );
                }

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width <= 0 || height <= 0
                        || (long) width * height > MAX_PIXELS) {

                    throw new BadRequestException(
                            "Image resolution exceeds the permitted limit"
                    );
                }

                image = reader.read(0);

                if (image == null) {
                    throw new BadRequestException(
                            "Invalid image content"
                    );
                }

            } finally {
                reader.dispose();
            }

        } catch (IOException exception) {
            throw new BadRequestException(
                    "Could not decode the uploaded image"
            );
        }

        // Generate server-controlled filename

        String extension =
                format.equals("png") ? "png" : "jpg";

        String filename =
                userId + "_" + UUID.randomUUID()
                        + "." + extension;

        Path destination = resolveImagePath(filename);

        // Re-encode the image before storing

        try {

            boolean saved = ImageIO.write(
                    image,
                    extension,
                    destination.toFile()
            );

            if (!saved) {
                throw new IOException(
                        "Image encoder unavailable"
                );
            }

            long storedSize = Files.size(destination);

            if (storedSize > MAX_FILE_SIZE) {

                Files.deleteIfExists(destination);

                throw new BadRequestException(
                        "Processed image exceeds 5 MB"
                );
            }

            String contentType = extension.equals("png")
                    ? "image/png"
                    : "image/jpeg";

            return new ImageUploadResponse(
                    filename,
                    IMAGE_PREFIX + filename,
                    contentType,
                    storedSize
            );

        } catch (IOException exception) {

            try {
                Files.deleteIfExists(destination);
            } catch (IOException cleanupException) {
                exception.addSuppressed(cleanupException);
            }

            throw new IllegalStateException(
                    "Could not store uploaded image",
                    exception
            );
        }
    }

    // ================= VALIDATE IMAGE OWNERSHIP =================

    public String validateOwnedImage(
            String imageUrl,
            Long userId) {

        if (imageUrl == null || imageUrl.isBlank()) {
            return null;
        }

        if (!imageUrl.startsWith(IMAGE_PREFIX)) {
            throw new BadRequestException(
                    "Invalid image URL"
            );
        }

        String filename = imageUrl.substring(
                IMAGE_PREFIX.length()
        );

        Path path = resolveImagePath(filename);

        if (!filename.startsWith(userId + "_")) {
            throw new BadRequestException(
                    "You cannot attach another user's image"
            );
        }

        if (!Files.isRegularFile(
                path,
                java.nio.file.LinkOption.NOFOLLOW_LINKS)) {

            throw new BadRequestException(
                    "Uploaded image does not exist"
            );
        }

        return IMAGE_PREFIX + filename;
    }

    // ================= LOAD IMAGE =================

    public Resource loadImage(String filename) {

        Path path = resolveImagePath(filename);

        if (!Files.isRegularFile(
                path,
                java.nio.file.LinkOption.NOFOLLOW_LINKS)) {

            throw new ResourceNotFoundException(
                    "Image not found"
            );
        }

        try {

            Resource resource =
                    new UrlResource(path.toUri());

            if (!resource.isReadable()) {
                throw new ResourceNotFoundException(
                        "Image not found"
                );
            }

            return resource;

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not load image",
                    exception
            );
        }
    }

    // ================= SAFE FILE PATH =================

    private Path resolveImagePath(String filename) {

        if (filename == null || !filename.matches(
                "[0-9]+_[a-f0-9]{8}-[a-f0-9]{4}-"
                        + "[a-f0-9]{4}-[a-f0-9]{4}-"
                        + "[a-f0-9]{12}\\.(jpg|png)")) {

            throw new BadRequestException(
                    "Invalid image filename"
            );
        }

        Path path = uploadDirectory
                .resolve(filename)
                .normalize();

        if (!path.startsWith(uploadDirectory)) {
            throw new BadRequestException(
                    "Invalid image path"
            );
        }

        return path;
    }
}