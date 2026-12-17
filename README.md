# DMR Tier III 树莓派集群盒子

用树莓派和双工板搭建本地 DMR 集群基站。跨站业务可按需单独申请。

**[试用与安装指南](https://cao150702.github.io/DMR-Tier-III-Box/)**　·　[海能达手台写频](https://cao150702.github.io/DMR-Tier-III-Box/#radio)　·　[版本记录](https://github.com/Cao150702/DMR-Tier-III-Box/releases)

## 申请试用

四款树莓派共用一份 32 位试用镜像。请先让技术协助核对设备，本次未逐型号完成实机验收。

| 设备 | 本轮目标 |
| --- | --- |
| 树莓派 | Zero W、Zero 2 W、3B、3B+ |
| 双工板 | STM32F103、双 ADF7021、14.7456 MHz |
| 手台 | 支持 DMR Tier III，可配置集群参数 |

用微信联系 **BG3LKI**，提供呼号、树莓派型号和双工板照片。请勿把个人信息、密钥或设备日志贴到公开讨论区。

<img src="support.png" alt="BG3LKI 的微信二维码" width="184">

## 首次安装

1. 领取试用镜像，保留原卡。用 [Raspberry Pi Imager](https://www.raspberrypi.com/software/) 把 `.img.xz` 写入备用卡。
2. 断电装卡，接网线后开机，或连接 `DMR-Setup-` 开头的热点，打开 [配网页](http://10.42.0.1/) 设置 Wi-Fi。
3. 联网后自动尝试接入维护网，无需补文件。手机连回同一局域网，打开 [盒子管理页](http://raspberrypi.local/) 保存呼号。请技术协助确认板型，再关机断电按图准备 JP1。重新上电后提交刷板申请，由管理员授权和安装。
4. 等待时按[手台写频指南](https://cao150702.github.io/DMR-Tier-III-Box/#radio)设置。默认公用组为 **80020900**，务必开启组附着。

**维护权限**　试用镜像预装项目维护公钥，联网后会尝试自动加入项目的 Tailscale 维护网。维护人员在网络可达时可通过 SSH 以管理员权限操作盒子。接受这项安排后再写卡。

本仓库公开发布使用说明和版本记录。试用镜像单独交付，请勿转发。GitHub 的 Source code 只包含本资料站文件，不能写卡。

项目开发 **BH3HOV**　·　技术协助 **BG3LKI**
