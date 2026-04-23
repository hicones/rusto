mod pty;

#[tauri::command]
fn get_memory_usage() -> u64 {
    let mut sys = sysinfo::System::new();
    sys.refresh_all();
    let pid = sysinfo::get_current_pid().unwrap();
    if let Some(process) = sys.process(pid) {
        return process.memory();
    }
    0
}

#[tauri::command]
fn open_ide(path: Option<String>) -> Result<(), String> {
    let target_path = path.unwrap_or_else(|| ".".to_string());
    
    #[cfg(target_os = "macos")]
    {
        let apps = ["Antigravity", "Visual Studio Code", "Cursor", "Sublime Text", "Zed", "Xcode"];
        for app in apps {
            if let Ok(status) = std::process::Command::new("open")
                .arg("-a")
                .arg(app)
                .arg(&target_path)
                .status() {
                if status.success() {
                    return Ok(());
                }
            }
        }
    }

    let editors = ["code", "cursor", "antigravity", "subl", "zed", "atom"];
    for editor in editors {
        if let Ok(status) = std::process::Command::new("zsh")
            .arg("-lc")
            .arg(format!("command -v {0} && {0} {1}", editor, target_path))
            .status() {
            if status.success() {
                return Ok(());
            }
        }
    }

    #[cfg(target_os = "macos")]
    std::process::Command::new("open")
        .arg(&target_path)
        .spawn()
        .map_err(|e| e.to_string())?;
    
    #[cfg(not(target_os = "macos"))]
    std::process::Command::new("xdg-open")
        .arg(&target_path)
        .spawn()
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .on_menu_event(|app, event| {
            use tauri::Emitter;
            if event.id() == "ide_vscode" {
                let _ = app.emit("set-ide", "code");
            } else if event.id() == "ide_cursor" {
                let _ = app.emit("set-ide", "cursor");
            }
        })
        .manage(pty::PtyManager::new())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_memory_usage,
            open_ide,
            pty::spawn_pty,
            pty::write_pty,
            pty::resize_pty,
            pty::kill_pty
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
