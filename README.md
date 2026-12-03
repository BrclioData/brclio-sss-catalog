# Super Simple Songs 音视频部署目录

当前目录收录 2007 个已验证的播放入口，分布在 58 个媒体仓库中。

中央目录由 Cloudflare Pages 项目 `brclio-sss-catalog-git` 跟踪本仓库的 `main` 分支。推送到 `main` 后，Cloudflare 会自动发布 `public/`。[打开目录首页](https://brclio-sss-catalog-git.pages.dev/) · [音视频 JSON](https://brclio-sss-catalog-git.pages.dev/index.json) · [纯音频目录](https://brclio-sss-catalog-git.pages.dev/audio/) · [播放器导入用音频 JSON](https://brclio-sss-catalog-git.pages.dev/audio.json)

| 文件 | 内容 |
| --- | --- |
| [音视频播放链接清单.md](音视频播放链接清单.md) | 按本地文件核对播放格式、所属项目和链接 |
| [音视频链接.csv](音视频链接.csv) | 全量音视频清单，可在电子表格中筛选 |
| [超过100MB的音频.md](超过100MB的音频.md) | 查看大音频的原始大小和已上线的 HLS 地址 |
| [GitHub仓库存储清单.md](GitHub仓库存储清单.md) | 各私有仓库的容量、媒体数和提交记录 |
| [Cloudflare部署项目清单.md](Cloudflare部署项目清单.md) | 项目、生产域名和部署状态 |
| [public/index.html](public/index.html) | 公开可搜索的音视频目录首页 |
| [public/index.json](public/index.json) | 已验证媒体编号、播放地址和统一入口路径 |
| [public/audio/index.html](public/audio/index.html) | 纯音频目录及在线播放 |
| [public/audio.json](public/audio.json) | 可供播放器或 AI 批量导入的音频清单 |
| [儿歌音乐链接.md](儿歌音乐链接.md) | 精选儿歌的音频播放链接 |
| [儿歌视频链接.md](儿歌视频链接.md) | 精选儿歌的视频播放链接 |
| [儿歌作品审核.tsv](儿歌作品审核.tsv) | 按作品 ID 保存收录决定及核对依据 |

## 两份精选儿歌清单

[儿歌音乐网页](https://brclio-sss-catalog-git.pages.dev/songs-audio/) · [儿歌音乐 JSON](https://brclio-sss-catalog-git.pages.dev/songs-audio.json) · [儿歌视频网页](https://brclio-sss-catalog-git.pages.dev/songs-video/) · [儿歌视频 JSON](https://brclio-sss-catalog-git.pages.dev/songs-video.json)

两份 JSON 按作品各保留一个可播放版本。用 `work_id` 配对同一作品的音频和视频，用 `playback_url` 播放。
`song_type` 为 `single` 的是完整单曲，为 `compilation` 的是儿歌串烧或连续歌集。收录范围包括完整的儿歌演唱、节奏童谣和可跟唱的卡拉 OK 版本。故事与课堂节目、歌曲节选和助眠背景配乐留在完整资料库。

## 播放链接

公开索引中的 `playback_url` 是当前播放链接。完成自定义域名校验的条目使用该域名，其余条目使用对应的 Pages 地址。`pages_url` 始终保留媒体分片项目的完整原始播放地址。`gateway_path` 是目录网页同源使用的相对入口，如 `/s001/v/作品编号/file.mp4`。HLS 条目的入口为 `index.m3u8`。

## 批量导入音频

`/audio.json` 覆盖 1,006 个音频文件。首次导入时合并 `items` 和 `pending`，按稳定的 `id` 建立全部曲目。仅对 `items` 中的条目启用播放，使用 `items[].playback_url`。再次导入时按同一 `id` 更新，原先待上线的曲目可直接启用。HLS 曲目的播放入口为 M3U8，`mime_type` 为 `application/vnd.apple.mpegurl`。

两组条目的 `github_file_url` 指向私有仓库中已核验提交的音频文件或 HLS 清单。具有该仓库访问权限的用户可打开链接核对归档。待上线曲目保留在 `pending`，`count` 和 `pending_count` 合计等于 `total_count`。

浏览器和 Node.js 可以直接用 `fetch` 读取 JSON。Python 后端使用 `urllib` 时，请将 HTTP 请求头 `User-Agent` 设为播放器自己的名称和版本，例如 `BrclioPlayer/1.0`。Cloudflare 会对默认的 `Python-urllib` 客户端返回 HTTP 403。

## 切换自定义域名

将域名绑定到中央目录的 Cloudflare Pages 项目并等待 DNS 和 HTTPS 生效后，在本地媒体工作区运行以下两条命令。请把示例域名替换为已绑定的域名。

```sh
python3 部署工具/switch_domain.py https://media.example.com
python3 部署工具/catalog.py
```

第一条命令逐项验证新入口，再更新本地 CSV 和 Markdown。第二条命令将新的当前播放链接发布到中央目录，并从 Pages 域名和自定义域名读取公开索引核对结果。
