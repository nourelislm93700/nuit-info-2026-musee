# Backend Spring Boot du Musée 2046 (API + DocAgent), pour Render ou tout hébergeur Docker.
# Construction depuis la racine du dépôt : docker build -t musee-2046 .

# --- 1. Compilation avec Maven
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app/backend
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
RUN mvn -q -B -DskipTests package

# --- 2. Image d'exécution (légère)
FROM eclipse-temurin:17-jre
WORKDIR /app/backend
COPY --from=build /app/backend/target/*.jar app.jar
# Le backend sert aussi le site (application.properties : file:../frontend/), utile pour le mode curl
COPY frontend /app/frontend
# Réglé pour l'offre gratuite de Render (512 Mo de RAM)
ENV JAVA_OPTS="-Xmx300m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1"
EXPOSE 8080
CMD ["sh", "-c", "java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar app.jar"]