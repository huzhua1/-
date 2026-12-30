# 家具产品目录

## 1. 部署
连接 Cloudflare Pages 与 GitHub 仓库 `huzhua1/-` 的 `main` 分支；框架选择 None，构建命令留空，输出目录为仓库根目录（`.`）。Git 集成后提交会自动重新部署。直接上传仅适合临时预览，不能自动跟踪 Git。也可在本地通过 HTTP 静态服务器预览（不要直接双击 HTML）。

## 2. 连接后台
在 Decap Turbo 创建组织、安装 Turbo GitHub App 并选择此仓库。创建站点，选择 `main`，登记部署后的 `https://你的站点/admin/`，将站点 ID 填到 `admin/config.yml` 的 `turbo_site_id`。参考 [官方连接说明](https://decapcms.org/docs/turbo-connecting-a-site/)。当前后台尚未接通，需实际验证登录和保存。仓库为公开仓库，请勿将真实批发价格、密钥或私密信息写入产品数据或代码。

## 3. 使用后台
连接完成后打开网站 `/admin/`，登录后进入「产品管理 → 产品列表」，删除 DEMO 示例或替换为正式资料。点击添加，填写唯一编号、名称、分类、图片、介绍和规格后保存。分类图片会自动使用该类第一张有效产品图，新分类自动出现在导航中。保存提交到 GitHub 后由 Cloudflare 自动部署。
