# Usa la última versión estable de Debian
FROM debian:bookworm

LABEL maintainer="Maintainer"
LABEL description="Contenedor de osTicket con Apache, PHP e idioma portugués (Portugal)"

ENV DEBIAN_FRONTEND=noninteractive
ENV OSTICKET_VERSION=1.18.2
ENV OSTICKET_LANG=pt_PT

# Instalar Apache, PHP y extensiones necesarias
RUN apt update && apt install -y \
    apache2 \
    php \
    php-cli \
    php-common \
    php-mysql \
    php-gd \
    php-intl \
    php-xml \
    php-mbstring \
    php-curl \
    php-zip \
    php-apcu \
    php-bcmath \
    php-imap \
    unzip \
    wget \
    curl \
    ca-certificates \
    && apt clean && rm -rf /var/lib/apt/lists/*

# Descargar e instalar osTicket
WORKDIR /var/www/html
RUN wget https://github.com/osTicket/osTicket/releases/download/v${OSTICKET_VERSION}/osTicket-v${OSTICKET_VERSION}.zip \
    && unzip osTicket-v${OSTICKET_VERSION}.zip -d osticket \
    && cp osticket/upload/include/ost-sampleconfig.php osticket/upload/include/ost-config.php \
    && chown -R www-data:www-data /var/www/html/osticket \
    && chmod 0666 /var/www/html/osticket/upload/include/ost-config.php \
    && rm osTicket-v${OSTICKET_VERSION}.zip

RUN chown -R www-data:www-data /var/www/html/osticket/upload \
    && chmod -R 755 /var/www/html/osticket/upload


# Copiar idioma portugués desde carpeta local
COPY idiomas/${OSTICKET_LANG}.phar /var/www/html/osticket/upload/include/i18n/${OSTICKET_LANG}.phar
RUN chown www-data:www-data /var/www/html/osticket/upload/include/i18n/${OSTICKET_LANG}.phar

# Configurar Apache
RUN echo "<VirtualHost *:80>\n\
    DocumentRoot /var/www/html/osticket/upload\n\
    <Directory /var/www/html/osticket/upload>\n\
        AllowOverride All\n\
        Require all granted\n\
    </Directory>\n\
    ErrorLog /var/log/apache2/osticket_error.log\n\
    CustomLog /var/log/apache2/osticket_access.log combined\n\
</VirtualHost>" > /etc/apache2/sites-available/000-default.conf

RUN a2enmod rewrite

# Exponer el puerto web
EXPOSE 80

# Comando por defecto
CMD ["apache2ctl", "-D", "FOREGROUND"]
