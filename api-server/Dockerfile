FROM eclipse-temurin:17-jdk-noble AS build-stage

ENV LANG=C.UTF-8

WORKDIR /root
COPY . .
RUN ./gradlew build --no-daemon
RUN tar xf app/build/distributions/app.tar -C app/build/distributions


FROM gcr.io/distroless/java17-debian12

WORKDIR /usr/local
COPY --from=build-stage /root/app/build/distributions/app /usr/local/

ENV APP_ENV=production
EXPOSE 1234
ENTRYPOINT ["java", "-jar", "/usr/local/lib/app.jar"]
