/**
 * 业务说明：Tauri 2 桌面壳入口（coding-kit 文档预览客户端）
 * - 窗口配置全部在 tauri.conf.json（无框窗口 decorations:false，标题栏由渲染端 DesktopTitleBar 充当）
 * - 窗口控制（最小化 / 最大化 / 关闭 / 拖拽）经 @tauri-apps/api 的 core:window 权限直接调用，
 *   无需自定义 command；单实例锁如后续需要再引入 tauri-plugin-single-instance
 */
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
