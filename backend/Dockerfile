FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace/backend

COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

COPY src ./src
RUN ./mvnw package -DskipTests -B

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S spring && adduser -S spring -G spring

COPY --from=builder /workspace/backend/target/*.jar app.jar
RUN chown spring:spring /app/app.jar

USER spring:spring

ENV SPRING_PROFILES_ACTIVE=prod
ENV SERVER_PORT=8080
ENV JAVA_OPTS="-XX:+UseSerialGC -Xms128m -Xmx320m -XX:MaxMetaspaceSize=110m"

EXPOSE 8080

ENTRYPOINT [ "sh", "-c", "exec java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar /app/app.jar" ]