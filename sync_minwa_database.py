import os
import sys
import json
import time

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r'H:\@ふるさと桐生の民話'
SITE_DIR = os.path.join(BASE_DIR, '公式サイト')
ASSETS_IMG_DIR = os.path.join(SITE_DIR, 'assets', 'images')
DATA_JSON_PATH = os.path.join(SITE_DIR, 'minwa_database.json')

os.makedirs(SITE_DIR, exist_ok=True)
os.makedirs(ASSETS_IMG_DIR, exist_ok=True)

# Define Category Mapping
CATEGORY_MAP = {
    'いざない': 'かるた・五十音',
    '境野かるた': 'かるた・五十音',
    '境野の民話': '境野の民話',
    '新井亀太郎中将': '境野の民話',
    '新井家一族': '境野の民話',
    '新井家墓地': '境野の民話',
    '桐生市境野町町内散策': '境野の民話',
    '境野町町内旅散策': '境野の民話',
    '境野諏訪神社': '境野の民話',
    '@橋本直香翁小伝': '歴史・人物伝',
    '田中正造': '歴史・人物伝',
    '坂口安吾': '歴史・人物伝',
    '長島織吉': '歴史・人物伝',
    '佐羽家': '歴史・人物伝',
    '瑞龍山祥雲寺': '神社・仏閣・史跡',
    '桐生山鳳仙寺': '神社・仏閣・史跡',
    '浜の京加茂神社': '神社・仏閣・史跡',
    '浜の京加茂神社遷座者・遷座年': '神社・仏閣・史跡',
    '浜の京探訪': '神社・仏閣・史跡',
    '三ツ堀加茂神社': '神社・仏閣・史跡',
    '河童伝説': '河童・天狗・妖怪奇譚',
    '河童とあめ玉': '河童・天狗・妖怪奇譚',
    '河童淵の怪': '河童・天狗・妖怪奇譚',
    '黒弊の天狗': '河童・天狗・妖怪奇譚',
    '根精様': '河童・天狗・妖怪奇譚',
    'たたりじゃあ': '河童・天狗・妖怪奇譚',
    '桐生まつり': '祭り・民俗・八木節',
    '八木節': '祭り・民俗・八木節',
    '天祭': '祭り・民俗・八木節',
    '大人のぬりえ': '祭り・民俗・八木節',
    '2台台風': '災害・歴史写真',
    '記録写真': '災害・歴史写真',
    '@桐生の民話ファイル': '出版原稿・全集',
    '動画': '動画・メディア',
    '動画シナリオ': '動画・メディア',
    '動画プロンプト': '動画・メディア',
    'ブログ': '活動記録・ブログ'
}

def get_file_type(ext):
    ext = ext.lower()
    if ext in ['.pdf']: return 'PDF文書'
    if ext in ['.mp4', '.webm', '.mkv', '.avi']: return '動画'
    if ext in ['.mp3', '.wav', '.m4a']: return '音声・朗読'
    if ext in ['.docx', '.doc', '.txt', '.xlsx']: return '原稿・テキスト'
    if ext in ['.jpg', '.jpeg', '.png', '.webp', '.jfif', '.tif', '.tiff', '.gif']: return '画像・写真'
    return 'その他'

def scan_all_materials():
    print(f"Scanning archive from: {BASE_DIR}...")
    materials = []
    category_counts = {}
    type_counts = {}
    
    for root, dirs, files in os.walk(BASE_DIR):
        # Exclude web output directory itself
        if '公式サイト' in root or 'HP_サイト' in root or 'backup' in root.lower():
            continue
            
        rel_path = os.path.relpath(root, BASE_DIR)
        top_folder = rel_path.split(os.sep)[0] if rel_path != '.' else '基本資料'
        
        category = CATEGORY_MAP.get(top_folder, 'その他の資料')
        category_counts[category] = category_counts.get(category, 0) + len(files)
        
        for f in sorted(files):
            # ignore temporary or hidden files
            if f.startswith('~$') or f.startswith('.') or f.endswith('.tmp') or f.endswith('.lnk'):
                continue
                
            full_path = os.path.join(root, f)
            file_rel = os.path.relpath(full_path, BASE_DIR)
            ext = os.path.splitext(f)[1].lower()
            file_type = get_file_type(ext)
            type_counts[file_type] = type_counts.get(file_type, 0) + 1
            
            try:
                size_bytes = os.path.getsize(full_path)
                mtime = os.path.getmtime(full_path)
                mtime_str = time.strftime('%Y-%m-%d', time.localtime(mtime))
            except Exception:
                size_bytes = 0
                mtime_str = ""
                
            materials.append({
                'title': f,
                'name': os.path.splitext(f)[0],
                'folder': top_folder,
                'category': category,
                'type': file_type,
                'ext': ext,
                'path': file_rel.replace('\\', '/'),
                'size': size_bytes,
                'date': mtime_str
            })
            
    print(f"Total materials cataloged: {len(materials)}")
    
    # Save database JSON
    db_data = {
        'generated_at': time.strftime('%Y-%m-%d %H:%M:%S'),
        'total_count': len(materials),
        'categories': category_counts,
        'types': type_counts,
        'items': materials
    }
    
    with open(DATA_JSON_PATH, 'w', encoding='utf-8') as fp:
        json.dump(db_data, fp, ensure_ascii=False, indent=2)
        
    print(f"Saved minwa database to: {DATA_JSON_PATH}")
    return db_data

if __name__ == '__main__':
    scan_all_materials()
