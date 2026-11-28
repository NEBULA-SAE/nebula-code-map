import os
import re
import sys
import stat
import shutil
import socket
import tempfile
import threading
import subprocess
from concurrent.futures import ThreadPoolExecutor
import eel
import webview

# Папки, которые всегда пропускаем
IGNORED_DIRS = {
    'node_modules', 'dist', 'build', '.git', '.vscode', '.next', '.nuxt',
    'coverage', 'vendor', 'target', '__pycache__', '.venv', 'venv',
    'assets', 'images', 'img', 'fonts', 'icons', '__tests__', '__mocks__',
    'test', 'tests', 'e2e', 'cypress', 'playwright', 'fixtures',
    'storybook', 'stories', '.idea', '.cache'
}

IGNORED_FILES = {
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb',
    'cargo.lock', 'poetry.lock', 'composer.lock', '.ds_store', 'license'
}

ALLOWED_EXTS = {
    '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.rs', '.go',
    '.php', '.rb', '.java', '.kt', '.cs', '.dart', '.html', '.css', '.scss',
    '.vue', '.svelte', '.json', '.toml', '.yml', '.yaml', '.ini', '.conf',
    '.cfg', '.properties', '.sh', '.bash', '.ps1', '.bat', '.md', '.sql',
    '.txt', '.xml', '.env'
}

MAX_FILE_SIZE = 200 * 1024  # 200 КБ на файл
_LAST_LOCAL_REPO_DIR = None


def _force_remove_readonly(func, path, exc_info):
    """Помогает удалить read-only файлы из .git на Windows."""
    try:
        os.chmod(path, stat.S_IWRITE)
        func(path)
    except Exception:
        pass


def parse_github_url(raw: str):
    cleaned = raw.strip().rstrip('/').removesuffix('.git')
    m = re.search(r'github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)', cleaned, re.I)
    if m:
        return m.group(1), m.group(2)
    m2 = re.match(r'^([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)$', cleaned)
    if m2:
        return m2.group(1), m2.group(2)
    return None


def is_valid_file(rel_path: str, full_path: str) -> bool:
    name = os.path.basename(rel_path).lower()

    if (
        name == '.env' or name.startswith('.env.') or
        name in {'.npmrc', '.pypirc', '.netrc'} or
        name.endswith(('.pem', '.key'))
    ):
        return True

    if name in IGNORED_FILES:
        return False
    if re.search(r'\.(test|spec|stories|mock|d)\.(ts|tsx|js|jsx|mjs)$', name):
        return False
    if re.search(r'\.min\.(js|css)$', name):
        return False

    _, ext = os.path.splitext(name)
    if ext not in ALLOWED_EXTS:
        return False

    try:
        if os.path.getsize(full_path) > MAX_FILE_SIZE:
            return False
    except OSError:
        return False

    return True


def _read_single_file(args):
    rel_path, full_path = args
    try:
        with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        if '\x00' in content[:1024]:
            return None
        return {'path': rel_path, 'code': content}
    except Exception:
        return None


def collect_files_multithreaded(root_dir: str):
    tasks = []
    for current_root, dirs, files in os.walk(root_dir):
        dirs[:] = [d for d in dirs if d.lower() not in IGNORED_DIRS]
        for fname in files:
            full_path = os.path.join(current_root, fname)
            rel_path = os.path.relpath(full_path, root_dir).replace('\\', '/')
            if is_valid_file(rel_path, full_path):
                tasks.append((rel_path, full_path))

    workers = min(32, (os.cpu_count() or 4) * 4)
    results = []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for item in pool.map(_read_single_file, tasks):
            if item is not None:
                results.append(item)
    return results


@eel.expose
def scan_github_repo_pc(raw_url: str):
    parsed = parse_github_url(raw_url)
    if not parsed:
        return {'ok': False, 'error': 'Неверный формат ссылки. Используйте https://github.com/user/repo или user/repo'}

    owner, repo = parsed
    clone_url = f'https://github.com/{owner}/{repo}.git'
    temp_dir = tempfile.mkdtemp(prefix='nebula_repo_')

    try:
        creation_flags = subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0
        proc = subprocess.run(
            ['git', 'clone', '--depth', '1', clone_url, temp_dir],
            capture_output=True,
            text=True,
            timeout=180,
            creationflags=creation_flags
        )
        if proc.returncode != 0:
            err_msg = (proc.stderr or proc.stdout or 'Ошибка git clone').strip().splitlines()[-1]
            return {'ok': False, 'error': f'Git error: {err_msg}'}

        files = collect_files_multithreaded(temp_dir)
        if not files:
            return {'ok': False, 'error': 'В репозитории не найдено подходящих текстовых файлов'}

        return {
            'ok': True,
            'name': f'{owner}/{repo}',
            'files': files,
            'meta': {
                'owner': owner,
                'repo': repo,
                'branch': 'HEAD',
                'stars': 0,
                'description': 'Загружено напрямую через локальный Git (без лимитов)',
                'url': f'https://github.com/{owner}/{repo}'
            }
        }
    except FileNotFoundError:
        return {'ok': False, 'error': 'Git не найден на ПК. Установите Git for Windows.'}
    except subprocess.TimeoutExpired:
        return {'ok': False, 'error': 'Превышено время клонирования (180 сек).'}
    except Exception as e:
        return {'ok': False, 'error': str(e)}
    finally:
        shutil.rmtree(temp_dir, onerror=_force_remove_readonly)


@eel.expose
def open_local_folder_pc():
    """Открывает одно окно выбора папки через Tkinter и многопоточно читает проект."""
    global _LAST_LOCAL_REPO_DIR
    try:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        root.update_idletasks()
        folder = filedialog.askdirectory(
            parent=root,
            title='Выберите папку проекта для NEBULA Code Map'
        )
        root.destroy()
        if not folder:
            return {'ok': False, 'cancelled': True}

        _LAST_LOCAL_REPO_DIR = folder
        files = collect_files_multithreaded(folder)
        if not files:
            return {'ok': False, 'error': 'В выбранной папке не найдено исходных файлов'}

        return {
            'ok': True,
            'name': os.path.basename(os.path.normpath(folder)) or folder,
            'files': files
        }
    except Exception as e:
        return {'ok': False, 'error': str(e)}


@eel.expose
def get_file_git_history_pc(rel_path: str, limit: int = 8):
    """Возвращает последние коммиты по конкретному файлу из локального git-репозитория."""
    if not _LAST_LOCAL_REPO_DIR or not os.path.isdir(os.path.join(_LAST_LOCAL_REPO_DIR, '.git')):
        return {'ok': False, 'error': 'Локальная папка не является Git-репозиторием'}
    try:
        creation_flags = subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0
        fmt = '%h|%an|%ad|%s'
        proc = subprocess.run(
            ['git', '-C', _LAST_LOCAL_REPO_DIR, 'log', f'-n{int(limit)}', '--date=short', f'--pretty=format:{fmt}', '--', rel_path],
            capture_output=True,
            text=True,
            encoding='utf-8',
            errors='ignore',
            timeout=15,
            creationflags=creation_flags
        )
        if proc.returncode != 0:
            return {'ok': False, 'error': 'Не удалось прочитать git log'}
        commits = []
        for line in proc.stdout.splitlines():
            parts = line.split('|', 3)
            if len(parts) == 4:
                commits.append({'sha': parts[0], 'author': parts[1], 'date': parts[2], 'message': parts[3]})
        return {'ok': True, 'commits': commits}
    except Exception as e:
        return {'ok': False, 'error': str(e)}


_LOCK_SOCKET = None


def _acquire_single_instance_lock() -> bool:
    """Защита от запуска второй копии приложения на том же ПК."""
    global _LOCK_SOCKET
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.bind(('127.0.0.1', 49152))
        sock.listen(1)
        _LOCK_SOCKET = sock
        return True
    except OSError:
        return False


def _force_quit_app(*_args):
    """Мгновенно завершает процесс без ожидания WebView2 и фоновых потоков."""
    global _LOCK_SOCKET
    try:
        if _LOCK_SOCKET:
            _LOCK_SOCKET.close()
            _LOCK_SOCKET = None
    except Exception:
        pass
    if os.name == 'nt':
        try:
            import ctypes
            ctypes.windll.kernel32.TerminateProcess(
                ctypes.windll.kernel32.GetCurrentProcess(), 0
            )
        except Exception:
            pass
    os._exit(0)


_MAIN_WINDOW = None


@eel.expose
def minimize_app_pc():
    """Сворачивает окно приложения."""
    if _MAIN_WINDOW is not None:
        try:
            _MAIN_WINDOW.minimize()
        except Exception:
            pass


@eel.expose
def toggle_fullscreen_pc():
    """Переключает полноэкранный режим окна."""
    if _MAIN_WINDOW is not None:
        try:
            _MAIN_WINDOW.toggle_fullscreen()
        except Exception:
            pass


@eel.expose
def close_app_pc():
    """Мгновенно завершает процесс приложения."""
    _force_quit_app()


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def _get_web_root() -> str:
    if getattr(sys, 'frozen', False) and hasattr(sys, '_MEIPASS'):
        return os.path.join(sys._MEIPASS, 'web')
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), 'web')


if __name__ == '__main__':
    if not _acquire_single_instance_lock():
        os._exit(0)

    web_dir = _get_web_root()
    port = _find_free_port()
    eel.init(web_dir)

    threading.Thread(
        target=lambda: eel.start(
            'index.html',
            mode=None,
            host='127.0.0.1',
            port=port,
            block=True,
        ),
        daemon=True,
    ).start()

    win_w, win_h = 1480, 920
    pos_x, pos_y = None, None
    if os.name == 'nt':
        try:
            import ctypes
            user32 = ctypes.windll.user32
            sw = int(user32.GetSystemMetrics(0))
            sh = int(user32.GetSystemMetrics(1))
            w_eff = min(win_w, max(960, sw - 40))
            h_eff = min(win_h, max(640, sh - 60))
            win_w, win_h = w_eff, h_eff
            pos_x = max(0, (sw - win_w) // 2)
            pos_y = max(0, (sh - win_h) // 2)
        except Exception:
            pass

    window = webview.create_window(
        title='NEBULA Code Map v2',
        url=f'http://127.0.0.1:{port}/index.html',
        width=win_w,
        height=win_h,
        x=pos_x,
        y=pos_y,
        min_size=(960, 640),
        frameless=True,
        easy_drag=False,
    )
    _MAIN_WINDOW = window
    window.events.closing += _force_quit_app
    window.events.closed += _force_quit_app
    webview.start(debug=False)