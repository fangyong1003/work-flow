FROM 172.16.33.228:6535/base/nginx:alpine
ENV TZ Asia/Shanghai
RUN ln -sf /usr/share/zoneinfo/${TZ} /etc/localtime \
    && echo ${TZ} > /etc/timezone
RUN rm -rf /etc/nginx/conf.d/default.conf
COPY dist /usr/share/nginx/dist
