# DMR Tier III

**[盒子软件](https://cao150702.github.io/DMR-Tier-III-Box/#box)　·　[中继台改装](https://cao150702.github.io/DMR-Tier-III-Box/#retrofit)　·　[联系 BH3HOV](https://cao150702.github.io/DMR-Tier-III-Box/#join)**

![山脊上的手台与远处的城市](ridge.webp)

## 盒子软件

自备树莓派和双工板，我们提供试用镜像并协助安装固件。单站可离线运行，跨站可单独申请开通。

- 树莓派 Zero W、Zero 2 W、3B、3B+ 共用 32 位镜像，尚未逐型号完成实机验收。
- 双工板用 STM32F103、双 ADF7021 和 14.7456 MHz 晶振。手台需支持 DMR Tier III。
- 联网试呼请使用公用组 **80020900**，务必开启组附着。

[写卡和配网](https://cao150702.github.io/DMR-Tier-III-Box/#install)　·　[双工板安装](https://cao150702.github.io/DMR-Tier-III-Box/#board)　·　[手台写频](https://cao150702.github.io/DMR-Tier-III-Box/#radio)　·　[离线指南](https://github.com/Cao150702/DMR-Tier-III-Box/releases)

试用盒子联网后自动尝试加入 Tailscale 维护网，无需另放文件。维护人员可通过 SSH 以管理员权限操作盒子。确认接受后再写卡。镜像单独提供，勿转发。仓库与 Release 仅含公开资料。

## 中继台改装

我们把摩托罗拉 **SLR5300** 改成了集群基站。与盒子跨站实测，双向语音清晰，接话、挂机正常。其他机型请先咨询。

## 联系 [BH3HOV](https://github.com/Cao150702)

申请试用请通过微信发送呼号、树莓派型号和板卡照片。咨询改装请附中继台型号。

<img src="bh3hov.png" width="180" alt="BH3HOV 的微信二维码">
