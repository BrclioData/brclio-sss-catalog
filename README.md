# Super Simple Songs 音视频部署目录

当前目录收录 687 个已验证的播放入口，分布在 4 个媒体仓库中。

中央目录由 Cloudflare Pages 项目 `brclio-sss-catalog-git` 跟踪本仓库的 `main` 分支。推送到 `main` 后，Cloudflare 会自动发布 `public/`。[打开目录首页](https://brclio-sss-catalog-git.pages.dev/) · [读取 JSON 索引](https://brclio-sss-catalog-git.pages.dev/index.json)

| 文件 | 内容 |
| --- | --- |
| [音视频播放链接清单.md](音视频播放链接清单.md) | 按本地文件核对播放格式、所属项目和链接 |
| [音视频链接.csv](音视频链接.csv) | 全量音视频清单，可在电子表格中筛选 |
| [GitHub仓库存储清单.md](GitHub仓库存储清单.md) | 各私有仓库的容量、媒体数和提交记录 |
| [Cloudflare部署项目清单.md](Cloudflare部署项目清单.md) | 项目、生产域名和部署状态 |
| [public/index.html](public/index.html) | 公开可搜索的音视频目录首页 |
| [public/index.json](public/index.json) | 已验证媒体编号、播放地址和统一入口路径 |

## 播放链接

公开索引中的 `playback_url` 是当前播放链接。完成自定义域名校验的条目使用该域名，其余条目使用对应的 Pages 地址。`pages_url` 始终保留媒体分片项目的完整原始播放地址。`gateway_path` 是目录网页同源使用的相对入口，如 `/s001/v/作品编号/file.mp4`。HLS 条目的入口为 `index.m3u8`。

## 切换自定义域名

将域名绑定到中央目录的 Cloudflare Pages 项目并等待 DNS 和 HTTPS 生效后，在本地媒体工作区运行以下两条命令。请把示例域名替换为已绑定的域名。

```sh
python3 部署工具/switch_domain.py https://media.example.com
python3 部署工具/catalog.py
```

第一条命令逐项验证新入口，再更新本地 CSV 和 Markdown。第二条命令将新的当前播放链接发布到中央目录，并从 Pages 域名和自定义域名读取公开索引核对结果。
