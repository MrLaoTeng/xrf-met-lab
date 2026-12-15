# 部署与回退

[独立公开仓库](https://github.com/MrLaoTeng/xrf-met-lab) 使用 main 根目录与 .nojekyll 发布 GitHub Pages。平台入口为 [hub.html](https://mrlaoteng.github.io/xrf-met-lab/hub.html)，XRF 使用相对链接，SEM 使用独立的线上链接。无需后端。使用远端 main 作为后续开发基线。初始本地预览与 GitHub 初始化的提交历史不同，避免强制推送。

正式发布前检查版本、验证记录和差异。保留 .github/workflows/test.yml，核对 GitHub Actions 运行结果。在仓库子路径验证三个入口、课程锚点、Recipe 查询串、导入导出、浏览器控制台与移动视窗。出现回归时通过新提交还原到上个已验证版本，重新检查站点。不改写已共享的历史。
