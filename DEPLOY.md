# 部署与回退

当前交付为独立本地仓库。无远端、无线上发布。网站只依赖本仓库的静态文件。

正式发布前检查仓库可见性、版本、测试记录、数据来源和提交差异。授权后使用独立 GitHub 仓库 xrf-met-lab，保持 main 根目录的 index.html、atom.html、sim.html、style.css、src 和 .nojekyll。保留 .github/workflows/test.yml，核对 GitHub Actions 运行结果。未来可从 main 根目录发布 GitHub Pages。

在仓库子路径验证三个入口、课程锚点、Recipe 查询串、导入导出、浏览器控制台与移动视窗。出现回归时通过新提交还原到上个已验证版本，重新检查站点。不改写已共享的历史。
