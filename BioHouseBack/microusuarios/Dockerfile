FROM mcr.microsoft.com/openjdk/jdk:21-ubuntu
VOLUME /tmp
ARG JAVA_OPTS
ENV JAVA_OPTS=$JAVA_OPTS
COPY target/microUsuarios-0.0.1-SNAPSHOT.jar microusuarios.jar
EXPOSE 5000
#ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar microusuarios.jar"]
# For Spring-Boot project, use the entrypoint below to reduce Tomcat startup time.
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -Djava.security.egd=file:/dev/./urandom -jar microusuarios.jar"]
