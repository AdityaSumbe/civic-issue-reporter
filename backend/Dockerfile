# Stage 1: Build Spring Boot application
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .

RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B clean package -DskipTests

# Stage 2: Runtime image
FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

RUN groupadd --system civic && \
    useradd --system --gid civic --home-dir /app civic && \
    mkdir -p /app/uploads && \
    chown -R civic:civic /app

COPY --from=build --chown=civic:civic \
    /app/target/civic-issue-reporter-0.0.1-SNAPSHOT.jar \
    /app/app.jar

USER civic

EXPOSE 8081

ENV JAVA_TOOL_OPTIONS="-Duser.timezone=Asia/Kolkata"

ENTRYPOINT ["java", "-jar", "/app/app.jar"]