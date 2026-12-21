# Serves the prebuilt site. deploy-cloudrun.ps1 fills web/dist before this image is built.
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY web/dist /usr/share/nginx/html
