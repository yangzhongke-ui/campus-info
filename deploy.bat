@echo off
chcp 65001 >nul
setlocal
echo ============================================
echo  部署到 GitHub Pages (请先确认已登录 GitHub)
echo ============================================
set /p GHUSER=请输入你的 GitHub 用户名: 
set "REPO=https://github.com/%GHUSER%/campus-info.git"
echo.
echo 将推送到: %REPO%
echo 若仓库还不存在, 请先在 https://github.com/new 新建名为 campus-info 的仓库(不要勾选任何初始化)
echo.
pause
git remote remove origin 2>nul
git remote add origin %REPO%
git push -u origin main
if errorlevel 1 goto :err
echo.
echo 推送成功! 请打开: https://github.com/%GHUSER%/campus-info/settings/pages
echo 选择 Branch: main, 文件夹 / (root), 点 Save
echo 1-2 分钟后访问: https://%GHUSER%.github.io/campus-info/
pause
exit /b 0
:err
echo 推送失败, 请检查用户名/网络/登录状态
pause
exit /b 1