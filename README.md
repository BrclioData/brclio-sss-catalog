# Super Simple Songs 音视频部署目录

当前目录收录 10 个已验证的播放入口，分布在 1 个媒体仓库中。

| 文件 | 内容 |
| --- | --- |
| [音视频播放链接清单.md](音视频播放链接清单.md) | 按本地文件核对播放格式、所属项目和链接 |
| [音视频链接.csv](音视频链接.csv) | 全量音视频清单，可在电子表格中筛选 |
| [GitHub仓库存储清单.md](GitHub仓库存储清单.md) | 各私有仓库的容量、媒体数和提交记录 |
| [Cloudflare部署项目清单.md](Cloudflare部署项目清单.md) | 项目、生产域名和部署状态 |
| [public/index.html](public/index.html) | 公开可搜索的音视频目录首页 |
| [public/index.json](public/index.json) | 已验证媒体编号、播放地址和统一入口路径 |

## 播放链接

`playback_url` 指向媒体项目的正式 Pages 域名。`gateway_path` 相对于当前目录站点，保留该路径即可把播放入口切换到所绑定的自定义域名。HLS 条目的入口为 `index.m3u8`，其余媒体文件使用原格式直链。
