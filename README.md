# [DMR Tier III · 数字集群通信系统](https://cao150702.github.io/DMR-Tier-III-Box/)

我们开发了基站软件、核心网和网页调度台。不同基站下的手台可以跨站组呼、互发短信。调度员能在浏览器里呼叫手台，在地图上查看手台上报的位置。

[跨站通话演示](https://cao150702.github.io/DMR-Tier-III-Box/#topology)　·　[系统架构](https://cao150702.github.io/DMR-Tier-III-Box/system/#inside)　·　[双工板 3D](https://cao150702.github.io/DMR-Tier-III-Box/board/)　·　[手台写频](https://cao150702.github.io/DMR-Tier-III-Box/radio/)　·　[使用手册](https://cao150702.github.io/DMR-Tier-III-Box/guide/)　·　[下载](https://cao150702.github.io/DMR-Tier-III-Box/downloads/)

![四座基站通过核心网互联，两侧的手台分别接入当地基站](art/network.webp)

**[MMDVM 盒子软件](https://cao150702.github.io/DMR-Tier-III-Box/system/#box)　·　[中继台改装](https://cao150702.github.io/DMR-Tier-III-Box/system/#retrofit)　·　[联系 BH3HOV](https://cao150702.github.io/DMR-Tier-III-Box/downloads/#join)**

[空中接口](https://cao150702.github.io/DMR-Tier-III-Box/system/#air)　·　[JP1 定位](https://cao150702.github.io/DMR-Tier-III-Box/board/#jp1)

## MMDVM 盒子软件

给你现有的双工 MMDVM 数字热点盒子装上我们的软件，低成本搭建自己的 DMR 集群站。我们提供 SD 卡镜像并协助安装固件。单站可离线使用，也可申请跨站联网。

- 本轮支持部分双工 MMDVM 盒子。单工版暂不支持。手台需支持 DMR Tier III。
- 联网试呼请使用公用组 **80020900**，务必开启组附着。

联网站写频：先确认盒子已切到 **巨网 / 1**。在 CPS「归属网络参数」选择巨网，网络标识填 1，区域码长度填 0，地级区域标识填 1。本地站点标识按归属站管理页填写，不是系统识别码或信道号。盒子升级不会改写手台；单站和未切网的站按实际参数填写。

![海能达 CPS 归属网络示意图：巨网，网络标识 1，不分区时区域码长度 0、地级区域标识 1，本地站点标识看本站参数](cps-huge.svg)

[写卡和配网](https://cao150702.github.io/DMR-Tier-III-Box/guide/#install)　·　[安装盒子固件](https://cao150702.github.io/DMR-Tier-III-Box/guide/#board)　·　[海能达 CPS](https://cao150702.github.io/DMR-Tier-III-Box/radio/#radio)　·　[摩托罗拉 RM](https://cao150702.github.io/DMR-Tier-III-Box/radio/#motorola)　·　[屏幕固件](https://cao150702.github.io/DMR-Tier-III-Box/firmware/)　·　[离线指南](https://github.com/Cao150702/DMR-Tier-III-Box/releases/tag/guide-v1.1-beta.3.2)

试用盒子联网后自动尝试加入 Tailscale 维护网，无需另放文件。维护人员可通过 SSH 以管理员权限操作盒子。确认接受后再写卡。镜像单独提供，勿转发。仓库与 Release 仅含公开资料。

## 中继台改装

我们把一台普通中继台（摩托罗拉 **SLR5300**）改装成了 DMR 集群基站。

## [功能一览](https://cao150702.github.io/DMR-Tier-III-Box/system/#features)

| 功能 | ✓ 已实现 | 测试中 | 开发中 |
| --- | --- | --- | --- |
| 语音通话 | 单呼与组呼、跨站组呼、分级抢话 | — | 手台全双工语音 |
| 短信与调度 | 手台跨站短信、调度短信收发、网页语音调度、终端点名 | — | — |
| GPS 定位 | 随话位置上报、主动位置上拉、周期定位、地图与轨迹回放 | — | — |
| 接入与管理 | 登记与组附着、终端与话组管理、调度权限管理 | 手台入网鉴权 | — |

跨站和网页调度需联网，定位与鉴权需手台支持。

## 联系 [BH3HOV](https://github.com/Cao150702)

[加入微信群](https://cao150702.github.io/DMR-Tier-III-Box/downloads/#group)　·　[抖音 cao150702](https://cao150702.github.io/DMR-Tier-III-Box/downloads/#douyin)　·　[微信赞赏](https://cao150702.github.io/DMR-Tier-III-Box/downloads/#reward)

申请试用请通过微信发一张 MMDVM 盒子照片，我们会帮你核对型号。咨询改装请附中继台型号。

<img src="bh3hov.png" width="180" alt="BH3HOV 的微信二维码">
