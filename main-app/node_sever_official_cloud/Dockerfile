FROM ubuntu:22.04

# Cài thư viện cần thiết
RUN apt-get update && \
    apt-get install -y libatomic1 ca-certificates netcat && \
    rm -rf /var/lib/apt/lists/*

# Tạo thư mục app
WORKDIR /app

# Copy file thực thi từ build
COPY build/node_sever_official_cloud-linux-arm64 .

# Cấp quyền thực thi cho đúng file
RUN chmod +x ./node_sever_official_cloud-linux-arm64

# (Tuỳ chọn) mở cổng nếu app dùng
EXPOSE 4000

# Copy file wait-for-it.sh
#COPY wait-for-it.sh ./wait-for-it.sh
# Cấp quyền thực thi cho file wait-for-it.sh
#RUN chmod +x ./wait-for-it.sh

# Chạy app khi container khởi động
#CMD ["./wait-for-it.sh", "emqx", "1883", "./sever_device_app-linux-arm64"]
CMD ["./node_sever_official_cloud-linux-arm64"]


