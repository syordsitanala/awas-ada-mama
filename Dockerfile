FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY ["tema ghibli/index.html", "/usr/share/nginx/html/index.html"]
