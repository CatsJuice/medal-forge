"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const SUPPORTED_LOCALES = ["en", "zh-CN", "ja", "ko", "es", "fr", "de", "pt-BR"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  "zh-CN": "简体中文",
  ja: "日本語",
  ko: "한국어",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  "pt-BR": "Português (Brasil)",
};

type Messages = Record<string, string>;

const zhCN: Messages = {
  "Rebuilt from the ground up as a new app": "从零重构的全新应用", "More features for designing medals": "更多奖章设计功能", "Higher-quality models and renders": "更高质量的模型与渲染", "Actively developed and maintained": "持续开发与维护", "Go to Medalsmith": "前往 Medalsmith", "Continue with the legacy version": "继续使用旧版",
  "Medal Forge is now Medalsmith": "Medal Forge 现已升级为 Medalsmith", "No longer maintained": "已停止维护", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge 已重构为 Medalsmith", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "这个开源 Web 版本已不再维护。Medalsmith 是全新重构的应用，功能更多，效果更好。", "Try Medalsmith": "试用 Medalsmith", "Minimize notice": "收起提示", "Show Medalsmith notice": "展开 Medalsmith 提示", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge 已停止维护，试试全新的 Medalsmith。",
  Language: "语言", New: "新建", "Import Showcase": "导入展示作品", Importing: "正在导入…", "Import showcase works": "导入展示作品",
  "Download JSON": "下载 JSON", Rename: "重命名", Delete: "删除",
  "Import works": "导入作品", "Export all works": "导出全部作品", "Close preview": "关闭预览",
  "Enable live 3D previews": "启用实时 3D 预览", "Disable live 3D previews": "停用实时 3D 预览",
  "Rename work": "重命名作品", "No showcase works were imported.": "未导入任何展示作品。",
  "Could not import showcase works.": "无法导入展示作品。", Ready: "就绪", "Loading work": "正在加载作品",
  "Loading work…": "正在加载作品…", Save: "保存", Saved: "已保存", Saving: "正在保存", "Save work": "保存作品",
  "Save failed": "保存失败", "Auto saved": "已自动保存", "Auto save failed": "自动保存失败",
  "Back to home": "返回主页", "Work name": "作品名称", "Presentation mode": "演示模式",
  "Open presentation mode": "打开演示模式", Source: "源文件", "Drop SVG here": "将 SVG 拖到此处",
  "or click to upload": "或点击上传", Objects: "对象", Inspector: "检查器", Shape: "形状", Material: "材质",
  "Brushed gold": "拉丝金", "Aged silver": "做旧银", "Blackened steel": "发黑钢", "Warm copper": "暖铜",
  "Amber glass": "琥珀玻璃", "White ceramic": "白色陶瓷", "Matte polymer": "哑光聚合物", Glass: "玻璃", Metal: "金属度", Rough: "粗糙度",
  Quality: "质量", Export: "导出", Color: "颜色", Thickness: "厚度", "Depth steps": "深度层级",
  Bevel: "倒角", "Bevel segments": "倒角分段", "Height offset": "高度偏移", "Curve segments": "曲线分段",
  "Curve precision": "曲线精度", "Path winding": "路径绕向", "Select a layer in the left sidebar.": "请在左侧边栏选择一个图层。",
  Radius: "半径", Width: "宽度", Height: "高度", "Corner radius": "圆角半径", "Reset to SVG color": "恢复 SVG 颜色",
  Dome: "穹顶", "Arc depth": "弧面深度", "Arc radius": "弧面半径", "Arc smoothness": "弧面平滑度",
  Lighting: "光照", "Open lighting control": "打开光照控制", "Light direction control": "光照方向控制", "Drag to move the light": "拖动光点调节光照",
  "Path tracing": "路径追踪", "Toggle path tracing": "切换路径追踪",
  "Path tracing unavailable": "当前设备无法使用路径追踪",
  "Initializing path tracing": "正在初始化路径追踪…", "Path tracing · {count} samples": "路径追踪 · {count} 个样本", "Path tracing complete · {count} samples": "路径追踪完成 · {count} 个样本", "Path tracing enabled": "已开启路径追踪", "Path tracing disabled": "已关闭路径追踪",
  "Path tracing failed": "路径追踪启动失败",
  "Preview mode": "预览模式", "SVG editor": "SVG 编辑器", Grid: "网格", Shadow: "阴影", "Background color": "背景颜色",
  "Toggle grid": "切换网格", "Toggle shadow": "切换阴影", "Canvas background": "画布背景",
  "Preset views": "预设视角", "Open preset views": "打开预设视角", "Front view": "正视图",
  "Upper right view": "右上透视图", "Upper left view": "左上透视图", "Right view": "右视图", "Left view": "左视图", "Top view": "俯视图",
  "Presentation Mode": "演示模式", Close: "关闭", "Close presentation mode": "关闭演示模式", Mode: "模式",
  Rotate: "旋转", Flip: "翻转", Rotation: "旋转", Scale: "缩放", "Starting orientation": "起始方向",
  "Ending orientation": "结束方向", Motion: "运动", Speed: "速度", Amplitude: "幅度", Frequency: "频率",
  Interval: "间隔", Duration: "时长", "Frame rate": "帧率", Draft: "草稿", Standard: "标准", High: "高",
  Linear: "线性", Sine: "正弦", "X axis": "X 轴", "Y axis": "Y 轴", "Z axis": "Z 轴",
  "Export Queue": "导出队列", "Export queue": "导出队列", "No exports yet": "暂无导出任务",
  "Save PNG": "保存 PNG", "Transparent PNG saved": "透明 PNG 已保存", "PNG export failed": "PNG 导出失败",
  "Download again": "再次下载", Clear: "清除", Downloaded: "已下载", Queued: "已排队", Failed: "失败",
  "Starting export": "正在开始导出", "Preparing download": "正在准备下载", "Building mesh": "正在构建网格",
  Vector: "矢量", "Zoom out": "缩小", "Zoom in": "放大", "Optimize anchors": "优化锚点", Strength: "强度",
  "Reset anchor optimization": "重置锚点优化", "Select one path layer to edit its anchors.": "选择一个路径图层以编辑锚点。",
  "Always recalculated from the original path.": "始终从原始路径重新计算。", "Select one path to optimize.": "选择一个路径进行优化。",
  "Only SVG uploads are accepted": "仅支持上传 SVG", "Import cancelled": "导入已取消", "Import failed": "导入失败",
  "Finish loading SVG before exporting": "请等待 SVG 加载完成后再导出", "Selection cleared": "已清除选择",
  "Switch to dark mode": "切换到深色模式", "Switch to light mode": "切换到浅色模式", "Export JSON": "导出 JSON",
  Undo: "撤销", Redo: "重做", "Undid last edit": "已撤销上一步编辑", "Redid last edit": "已重做上一步编辑",
  "Undo (⌘Z / Ctrl+Z)": "撤销（⌘Z / Ctrl+Z）", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "重做（⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y）",
};

const ja: Messages = {
  "Rebuilt from the ground up as a new app": "新しいアプリとしてゼロから再構築", "More features for designing medals": "メダルデザインのための機能がさらに充実", "Higher-quality models and renders": "より高品質なモデルとレンダリング", "Actively developed and maintained": "継続的に開発・メンテナンス中", "Go to Medalsmith": "Medalsmith へ移動", "Continue with the legacy version": "旧バージョンを使い続ける",
  "Medal Forge is now Medalsmith": "Medal Forge は Medalsmith になりました", "No longer maintained": "メンテナンス終了", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge は Medalsmith として生まれ変わりました", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "このオープンソースの Web 版はメンテナンスを終了しました。Medalsmith は機能がさらに充実し、より高品質な仕上がりを実現する新しいアプリです。", "Try Medalsmith": "Medalsmith を試す", "Minimize notice": "お知らせを最小化", "Show Medalsmith notice": "Medalsmith のお知らせを表示", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge はメンテナンスを終了しました。新しいアプリ Medalsmith をお試しください。",
  Language: "言語", New: "新規", Save: "保存", Saved: "保存済み", Saving: "保存中", Ready: "準備完了", Rename: "名前を変更", Delete: "削除",
  "Loading work": "作品を読み込み中", "Back to home": "ホームへ戻る", "Work name": "作品名",
  "Presentation mode": "プレゼンテーションモード", Source: "ソース", "Drop SVG here": "SVGをここにドロップ",
  "or click to upload": "またはクリックしてアップロード", Objects: "オブジェクト", Inspector: "インスペクター",
  Shape: "形状", Material: "マテリアル", Quality: "品質", Export: "書き出し", Color: "カラー",
  "Brushed gold": "ブラッシュドゴールド", "Aged silver": "エイジドシルバー", "Blackened steel": "ブラックスチール", "Warm copper": "ウォームカッパー",
  "Amber glass": "アンバーガラス", "White ceramic": "ホワイトセラミック", "Matte polymer": "マットポリマー", Glass: "ガラス", Metal: "メタル", Rough: "粗さ",
  Thickness: "厚さ", Bevel: "ベベル", "Bevel segments": "ベベル分割", "Curve segments": "曲線分割",
  Lighting: "ライティング", "Open lighting control": "ライティング調整を開く", "Light direction control": "光源方向の調整", "Drag to move the light": "ドラッグして光源を移動",
  "Path tracing": "パストレーシング", "Toggle path tracing": "パストレーシングを切り替え",
  "Path tracing unavailable": "このデバイスではパストレーシングを使用できません",
  "Initializing path tracing": "パストレーシングを初期化中…", "Path tracing · {count} samples": "パストレーシング · {count} サンプル", "Path tracing complete · {count} samples": "パストレーシング完了 · {count} サンプル", "Path tracing enabled": "パストレーシングを有効にしました", "Path tracing disabled": "パストレーシングを無効にしました",
  "Path tracing failed": "パストレーシングの起動に失敗しました",
  "Presentation Mode": "プレゼンテーションモード", Close: "閉じる", Mode: "モード", Rotate: "回転", Flip: "反転",
  Scale: "スケール", Speed: "速度", Duration: "長さ", "Frame rate": "フレームレート",
  "Export Queue": "書き出しキュー", "Export queue": "書き出しキュー", "No exports yet": "書き出しはまだありません",
  "Save PNG": "PNGを保存", "Transparent PNG saved": "透過PNGを保存しました", "PNG export failed": "PNGの書き出しに失敗しました",
  "Download again": "再ダウンロード", Clear: "消去", Vector: "ベクター", Strength: "強度",
  "Preset views": "プリセットビュー", "Open preset views": "プリセットビューを開く", "Front view": "正面図",
  "Upper right view": "右上ビュー", "Upper left view": "左上ビュー", "Right view": "右側面図", "Left view": "左側面図", "Top view": "上面図",
  Undo: "元に戻す", Redo: "やり直す", "Undid last edit": "直前の編集を元に戻しました", "Redid last edit": "直前の編集をやり直しました",
  "Undo (⌘Z / Ctrl+Z)": "元に戻す（⌘Z / Ctrl+Z）", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "やり直す（⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y）",
};

const ko: Messages = {
  "Rebuilt from the ground up as a new app": "새로운 앱으로 처음부터 재구축", "More features for designing medals": "더 많은 메달 디자인 기능", "Higher-quality models and renders": "더 높은 품질의 모델과 렌더링", "Actively developed and maintained": "지속적인 개발 및 유지 관리", "Go to Medalsmith": "Medalsmith로 이동", "Continue with the legacy version": "이전 버전 계속 사용", "Close": "닫기",
  "Medal Forge is now Medalsmith": "Medal Forge가 Medalsmith로 바뀌었습니다", "No longer maintained": "더 이상 유지 관리되지 않음", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge가 Medalsmith로 새롭게 재구축되었습니다", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "이 오픈소스 웹 버전은 더 이상 유지 관리되지 않습니다. Medalsmith는 더 많은 기능과 더 높은 품질을 제공하는 새로운 앱입니다.", "Try Medalsmith": "Medalsmith 사용해 보기", "Minimize notice": "알림 최소화", "Show Medalsmith notice": "Medalsmith 알림 표시", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge는 더 이상 유지 관리되지 않습니다. 새로운 앱 Medalsmith를 사용해 보세요.",
  Language: "언어", New: "새로 만들기", Save: "저장", Saved: "저장됨", Saving: "저장 중", Ready: "준비됨", Rename: "이름 변경", Delete: "삭제",
  "Loading work": "작업 불러오는 중", "Back to home": "홈으로", "Work name": "작업 이름", Source: "소스",
  "Drop SVG here": "여기에 SVG 놓기", "or click to upload": "또는 클릭하여 업로드", Objects: "개체",
  Inspector: "인스펙터", Shape: "모양", Material: "재질", Quality: "품질", Export: "내보내기", Color: "색상",
  "Brushed gold": "브러시드 골드", "Aged silver": "앤티크 실버", "Blackened steel": "블랙 스틸", "Warm copper": "웜 코퍼",
  "Amber glass": "앰버 글라스", "White ceramic": "화이트 세라믹", "Matte polymer": "매트 폴리머", Glass: "유리", Metal: "금속성", Rough: "거칠기",
  Lighting: "조명", "Open lighting control": "조명 컨트롤 열기", "Light direction control": "조명 방향 컨트롤", "Drag to move the light": "드래그하여 조명 이동",
  "Path tracing": "패스 트레이싱", "Toggle path tracing": "패스 트레이싱 전환",
  "Path tracing unavailable": "이 기기에서는 패스 트레이싱을 사용할 수 없습니다",
  "Initializing path tracing": "패스 트레이싱 초기화 중…", "Path tracing · {count} samples": "패스 트레이싱 · {count} 샘플", "Path tracing complete · {count} samples": "패스 트레이싱 완료 · {count} 샘플", "Path tracing enabled": "패스 트레이싱 켜짐", "Path tracing disabled": "패스 트레이싱 꺼짐",
  "Path tracing failed": "패스 트레이싱을 시작하지 못했습니다",
  "Presentation Mode": "프레젠테이션 모드", Mode: "모드", Rotate: "회전", Flip: "뒤집기", Scale: "크기",
  Speed: "속도", Duration: "길이", "Frame rate": "프레임 속도", "Export Queue": "내보내기 대기열",
  "Save PNG": "PNG 저장", "Transparent PNG saved": "투명 PNG 저장됨", "PNG export failed": "PNG 내보내기 실패",
  "Export queue": "내보내기 대기열", "No exports yet": "내보내기 항목 없음", Clear: "지우기",
  "Preset views": "프리셋 보기", "Open preset views": "프리셋 보기 열기", "Front view": "정면도",
  "Upper right view": "오른쪽 위 보기", "Upper left view": "왼쪽 위 보기", "Right view": "우측면도", "Left view": "좌측면도", "Top view": "평면도",
  Undo: "실행 취소", Redo: "다시 실행", "Undid last edit": "마지막 편집을 취소했습니다", "Redid last edit": "마지막 편집을 다시 실행했습니다",
  "Undo (⌘Z / Ctrl+Z)": "실행 취소(⌘Z / Ctrl+Z)", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "다시 실행(⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)",
};

const es: Messages = {
  "Rebuilt from the ground up as a new app": "Reconstruida desde cero como una nueva app", "More features for designing medals": "Más funciones para diseñar medallas", "Higher-quality models and renders": "Modelos y renders de mayor calidad", "Actively developed and maintained": "En desarrollo y mantenimiento activo", "Go to Medalsmith": "Ir a Medalsmith", "Continue with the legacy version": "Seguir con la versión antigua", "Close": "Cerrar",
  "Medal Forge is now Medalsmith": "Medal Forge ahora es Medalsmith", "No longer maintained": "Sin mantenimiento", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge se ha reconstruido como Medalsmith", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "Esta versión web de código abierto ya no recibe mantenimiento. Medalsmith es la nueva app, con más funciones y resultados de mayor calidad.", "Try Medalsmith": "Probar Medalsmith", "Minimize notice": "Minimizar aviso", "Show Medalsmith notice": "Mostrar aviso de Medalsmith", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge ya no recibe mantenimiento. Prueba Medalsmith, la nueva app.",
  Language: "Idioma", New: "Nuevo", Save: "Guardar", Saved: "Guardado", Saving: "Guardando", Ready: "Listo", Rename: "Renombrar", Delete: "Eliminar",
  "Loading work": "Cargando proyecto", "Back to home": "Volver al inicio", "Work name": "Nombre del proyecto",
  Source: "Origen", "Drop SVG here": "Suelta el SVG aquí", "or click to upload": "o haz clic para subir",
  Objects: "Objetos", Inspector: "Inspector", Shape: "Forma", Material: "Material", Quality: "Calidad", Export: "Exportar",
  "Brushed gold": "Oro cepillado", "Aged silver": "Plata envejecida", "Blackened steel": "Acero ennegrecido", "Warm copper": "Cobre cálido",
  "Amber glass": "Vidrio ámbar", "White ceramic": "Cerámica blanca", "Matte polymer": "Polímero mate", Glass: "Vidrio", Metal: "Metal", Rough: "Rugosidad",
  Lighting: "Iluminación", "Open lighting control": "Abrir control de iluminación", "Light direction control": "Control de dirección de luz", "Drag to move the light": "Arrastra para mover la luz",
  "Path tracing": "Trazado de rutas", "Toggle path tracing": "Alternar trazado de rutas",
  "Path tracing unavailable": "El trazado de rutas no está disponible en este dispositivo",
  "Initializing path tracing": "Inicializando el trazado de rutas…", "Path tracing · {count} samples": "Trazado de rutas · {count} muestras", "Path tracing complete · {count} samples": "Trazado de rutas completo · {count} muestras", "Path tracing enabled": "Trazado de rutas activado", "Path tracing disabled": "Trazado de rutas desactivado",
  "Path tracing failed": "No se pudo iniciar el trazado de rutas",
  Color: "Color", Thickness: "Grosor", Bevel: "Bisel", "Presentation Mode": "Modo presentación", Mode: "Modo",
  Rotate: "Rotar", Flip: "Voltear", Scale: "Escala", Speed: "Velocidad", Duration: "Duración",
  "Frame rate": "Fotogramas por segundo", "Export Queue": "Cola de exportación", "Export queue": "Cola de exportación",
  "Save PNG": "Guardar PNG", "Transparent PNG saved": "PNG transparente guardado", "PNG export failed": "Error al exportar el PNG",
  "No exports yet": "Aún no hay exportaciones", "Download again": "Descargar de nuevo", Clear: "Borrar",
  "Preset views": "Vistas predefinidas", "Open preset views": "Abrir vistas predefinidas", "Front view": "Vista frontal",
  "Upper right view": "Vista superior derecha", "Upper left view": "Vista superior izquierda", "Right view": "Vista derecha", "Left view": "Vista izquierda", "Top view": "Vista superior",
  Undo: "Deshacer", Redo: "Rehacer", "Undid last edit": "Se deshizo la última edición", "Redid last edit": "Se rehizo la última edición",
  "Undo (⌘Z / Ctrl+Z)": "Deshacer (⌘Z / Ctrl+Z)", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "Rehacer (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)",
};

const fr: Messages = {
  "Rebuilt from the ground up as a new app": "Entièrement reconstruite comme une nouvelle application", "More features for designing medals": "Plus de fonctionnalités pour concevoir des médailles", "Higher-quality models and renders": "Des modèles et des rendus de meilleure qualité", "Actively developed and maintained": "Activement développée et maintenue", "Go to Medalsmith": "Aller sur Medalsmith", "Continue with the legacy version": "Continuer avec l’ancienne version", "Close": "Fermer",
  "Medal Forge is now Medalsmith": "Medal Forge devient Medalsmith", "No longer maintained": "Plus maintenu", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge a été reconstruit sous le nom de Medalsmith", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "Cette version web open source n’est plus maintenue. Medalsmith est la nouvelle application, avec plus de fonctionnalités et des résultats de meilleure qualité.", "Try Medalsmith": "Essayer Medalsmith", "Minimize notice": "Réduire l’avis", "Show Medalsmith notice": "Afficher l’avis Medalsmith", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge n’est plus maintenu. Essayez Medalsmith, la nouvelle application.",
  Language: "Langue", New: "Nouveau", Save: "Enregistrer", Saved: "Enregistré", Saving: "Enregistrement", Ready: "Prêt", Rename: "Renommer", Delete: "Supprimer",
  "Loading work": "Chargement du projet", "Back to home": "Retour à l’accueil", "Work name": "Nom du projet",
  Source: "Source", "Drop SVG here": "Déposez le SVG ici", "or click to upload": "ou cliquez pour importer",
  Objects: "Objets", Inspector: "Inspecteur", Shape: "Forme", Material: "Matériau", Quality: "Qualité", Export: "Exporter",
  "Brushed gold": "Or brossé", "Aged silver": "Argent vieilli", "Blackened steel": "Acier noirci", "Warm copper": "Cuivre chaud",
  "Amber glass": "Verre ambré", "White ceramic": "Céramique blanche", "Matte polymer": "Polymère mat", Glass: "Verre", Metal: "Métal", Rough: "Rugosité",
  Lighting: "Éclairage", "Open lighting control": "Ouvrir le réglage de l’éclairage", "Light direction control": "Réglage de la direction lumineuse", "Drag to move the light": "Faites glisser pour déplacer la lumière",
  "Path tracing": "Path tracing", "Toggle path tracing": "Activer ou désactiver le path tracing",
  "Path tracing unavailable": "Le path tracing n’est pas disponible sur cet appareil",
  "Initializing path tracing": "Initialisation du path tracing…", "Path tracing · {count} samples": "Path tracing · {count} échantillons", "Path tracing complete · {count} samples": "Path tracing terminé · {count} échantillons", "Path tracing enabled": "Path tracing activé", "Path tracing disabled": "Path tracing désactivé",
  "Path tracing failed": "Échec du démarrage du path tracing",
  Color: "Couleur", Thickness: "Épaisseur", Bevel: "Biseau", "Presentation Mode": "Mode présentation", Mode: "Mode",
  Rotate: "Rotation", Flip: "Retournement", Scale: "Échelle", Speed: "Vitesse", Duration: "Durée",
  "Frame rate": "Fréquence d’images", "Export Queue": "File d’exportation", "Export queue": "File d’exportation",
  "Save PNG": "Enregistrer le PNG", "Transparent PNG saved": "PNG transparent enregistré", "PNG export failed": "Échec de l’exportation du PNG",
  "No exports yet": "Aucune exportation", "Download again": "Télécharger à nouveau", Clear: "Effacer",
  "Preset views": "Vues prédéfinies", "Open preset views": "Ouvrir les vues prédéfinies", "Front view": "Vue de face",
  "Upper right view": "Vue supérieure droite", "Upper left view": "Vue supérieure gauche", "Right view": "Vue de droite", "Left view": "Vue de gauche", "Top view": "Vue de dessus",
  Undo: "Annuler", Redo: "Rétablir", "Undid last edit": "La dernière modification a été annulée", "Redid last edit": "La dernière modification a été rétablie",
  "Undo (⌘Z / Ctrl+Z)": "Annuler (⌘Z / Ctrl+Z)", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "Rétablir (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)",
};

const de: Messages = {
  "Rebuilt from the ground up as a new app": "Von Grund auf als neue App entwickelt", "More features for designing medals": "Mehr Funktionen zum Gestalten von Medaillen", "Higher-quality models and renders": "Hochwertigere Modelle und Renderings", "Actively developed and maintained": "Aktiv weiterentwickelt und gepflegt", "Go to Medalsmith": "Zu Medalsmith", "Continue with the legacy version": "Mit der alten Version fortfahren", "Close": "Schließen",
  "Medal Forge is now Medalsmith": "Medal Forge heißt jetzt Medalsmith", "No longer maintained": "Nicht mehr gepflegt", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge wurde als Medalsmith neu entwickelt", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "Diese Open-Source-Webversion wird nicht mehr gepflegt. Medalsmith ist die neue App – mit mehr Funktionen und hochwertigeren Ergebnissen.", "Try Medalsmith": "Medalsmith ausprobieren", "Minimize notice": "Hinweis minimieren", "Show Medalsmith notice": "Medalsmith-Hinweis anzeigen", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge wird nicht mehr gepflegt. Probiere Medalsmith, die neue App.",
  Language: "Sprache", New: "Neu", Save: "Speichern", Saved: "Gespeichert", Saving: "Speichert", Ready: "Bereit", Rename: "Umbenennen", Delete: "Löschen",
  "Loading work": "Projekt wird geladen", "Back to home": "Zur Startseite", "Work name": "Projektname",
  Source: "Quelle", "Drop SVG here": "SVG hier ablegen", "or click to upload": "oder zum Hochladen klicken",
  Objects: "Objekte", Inspector: "Inspektor", Shape: "Form", Material: "Material", Quality: "Qualität", Export: "Export",
  "Brushed gold": "Gebürstetes Gold", "Aged silver": "Gealtertes Silber", "Blackened steel": "Geschwärzter Stahl", "Warm copper": "Warmes Kupfer",
  "Amber glass": "Bernsteinglas", "White ceramic": "Weiße Keramik", "Matte polymer": "Mattes Polymer", Glass: "Glas", Metal: "Metall", Rough: "Rauheit",
  Lighting: "Beleuchtung", "Open lighting control": "Beleuchtungssteuerung öffnen", "Light direction control": "Lichtrichtungssteuerung", "Drag to move the light": "Ziehen, um das Licht zu bewegen",
  "Path tracing": "Pathtracing", "Toggle path tracing": "Pathtracing umschalten",
  "Path tracing unavailable": "Pathtracing ist auf diesem Gerät nicht verfügbar",
  "Initializing path tracing": "Pathtracing wird initialisiert…", "Path tracing · {count} samples": "Pathtracing · {count} Samples", "Path tracing complete · {count} samples": "Pathtracing abgeschlossen · {count} Samples", "Path tracing enabled": "Pathtracing aktiviert", "Path tracing disabled": "Pathtracing deaktiviert",
  "Path tracing failed": "Pathtracing konnte nicht gestartet werden",
  Color: "Farbe", Thickness: "Dicke", Bevel: "Fase", "Presentation Mode": "Präsentationsmodus", Mode: "Modus",
  Rotate: "Drehen", Flip: "Wenden", Scale: "Skalierung", Speed: "Geschwindigkeit", Duration: "Dauer",
  "Frame rate": "Bildrate", "Export Queue": "Exportwarteschlange", "Export queue": "Exportwarteschlange",
  "Save PNG": "PNG speichern", "Transparent PNG saved": "Transparentes PNG gespeichert", "PNG export failed": "PNG-Export fehlgeschlagen",
  "No exports yet": "Noch keine Exporte", "Download again": "Erneut herunterladen", Clear: "Löschen",
  "Preset views": "Voreingestellte Ansichten", "Open preset views": "Voreingestellte Ansichten öffnen", "Front view": "Vorderansicht",
  "Upper right view": "Ansicht rechts oben", "Upper left view": "Ansicht links oben", "Right view": "Rechtsansicht", "Left view": "Linksansicht", "Top view": "Draufsicht",
  Undo: "Rückgängig", Redo: "Wiederholen", "Undid last edit": "Letzte Änderung rückgängig gemacht", "Redid last edit": "Letzte Änderung wiederholt",
  "Undo (⌘Z / Ctrl+Z)": "Rückgängig (⌘Z / Ctrl+Z)", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "Wiederholen (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)",
};

const ptBR: Messages = {
  "Rebuilt from the ground up as a new app": "Reconstruído do zero como um novo app", "More features for designing medals": "Mais recursos para criar medalhas", "Higher-quality models and renders": "Modelos e renderizações de maior qualidade", "Actively developed and maintained": "Em desenvolvimento e manutenção ativos", "Go to Medalsmith": "Ir para o Medalsmith", "Continue with the legacy version": "Continuar com a versão antiga", "Close": "Fechar",
  "Medal Forge is now Medalsmith": "Medal Forge agora é Medalsmith", "No longer maintained": "Sem manutenção", "Medal Forge has been rebuilt as Medalsmith": "Medal Forge foi reconstruído como Medalsmith", "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.": "Esta versão web de código aberto não recebe mais manutenção. Medalsmith é o novo app, com mais recursos e resultados de maior qualidade.", "Try Medalsmith": "Experimentar o Medalsmith", "Minimize notice": "Minimizar aviso", "Show Medalsmith notice": "Mostrar aviso do Medalsmith", "Medal Forge is no longer maintained. Try Medalsmith, the new app.": "Medal Forge não recebe mais manutenção. Experimente o Medalsmith, o novo app.",
  Language: "Idioma", New: "Novo", Save: "Salvar", Saved: "Salvo", Saving: "Salvando", Ready: "Pronto", Rename: "Renomear", Delete: "Excluir",
  "Loading work": "Carregando projeto", "Back to home": "Voltar ao início", "Work name": "Nome do projeto",
  Source: "Origem", "Drop SVG here": "Solte o SVG aqui", "or click to upload": "ou clique para enviar",
  Objects: "Objetos", Inspector: "Inspetor", Shape: "Forma", Material: "Material", Quality: "Qualidade", Export: "Exportar",
  "Brushed gold": "Ouro escovado", "Aged silver": "Prata envelhecida", "Blackened steel": "Aço enegrecido", "Warm copper": "Cobre quente",
  "Amber glass": "Vidro âmbar", "White ceramic": "Cerâmica branca", "Matte polymer": "Polímero fosco", Glass: "Vidro", Metal: "Metal", Rough: "Rugosidade",
  Lighting: "Iluminação", "Open lighting control": "Abrir controle de iluminação", "Light direction control": "Controle da direção da luz", "Drag to move the light": "Arraste para mover a luz",
  "Path tracing": "Path tracing", "Toggle path tracing": "Alternar path tracing",
  "Path tracing unavailable": "O path tracing não está disponível neste dispositivo",
  "Initializing path tracing": "Inicializando o path tracing…", "Path tracing · {count} samples": "Path tracing · {count} amostras", "Path tracing complete · {count} samples": "Path tracing concluído · {count} amostras", "Path tracing enabled": "Path tracing ativado", "Path tracing disabled": "Path tracing desativado",
  "Path tracing failed": "Não foi possível iniciar o path tracing",
  Color: "Cor", Thickness: "Espessura", Bevel: "Chanfro", "Presentation Mode": "Modo de apresentação", Mode: "Modo",
  Rotate: "Girar", Flip: "Virar", Scale: "Escala", Speed: "Velocidade", Duration: "Duração",
  "Frame rate": "Taxa de quadros", "Export Queue": "Fila de exportação", "Export queue": "Fila de exportação",
  "Save PNG": "Salvar PNG", "Transparent PNG saved": "PNG transparente salvo", "PNG export failed": "Falha ao exportar PNG",
  "No exports yet": "Nenhuma exportação", "Download again": "Baixar novamente", Clear: "Limpar",
  "Preset views": "Vistas predefinidas", "Open preset views": "Abrir vistas predefinidas", "Front view": "Vista frontal",
  "Upper right view": "Vista superior direita", "Upper left view": "Vista superior esquerda", "Right view": "Vista direita", "Left view": "Vista esquerda", "Top view": "Vista superior",
  Undo: "Desfazer", Redo: "Refazer", "Undid last edit": "A última edição foi desfeita", "Redid last edit": "A última edição foi refeita",
  "Undo (⌘Z / Ctrl+Z)": "Desfazer (⌘Z / Ctrl+Z)", "Redo (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)": "Refazer (⌘⇧Z / Ctrl+Shift+Z / Ctrl+Y)",
};

const messages: Record<Locale, Messages> = { en: {}, "zh-CN": zhCN, ja, ko, es, fr, de, "pt-BR": ptBR };
const STORAGE_KEY = "medal-forge-locale";

function resolveLocale(value?: string | null): Locale {
  if (!value) return "en";
  const exact = SUPPORTED_LOCALES.find((locale) => locale.toLowerCase() === value.toLowerCase());
  if (exact) return exact;
  const language = value.split("-")[0].toLowerCase();
  return SUPPORTED_LOCALES.find((locale) => locale.split("-")[0].toLowerCase() === language) ?? "en";
}

type I18nValue = string | number;
type I18nContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: string, values?: Record<string, I18nValue>) => string };
const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const detectedLocale = resolveLocale(stored || navigator.languages?.[0] || navigator.language);
    const frame = window.requestAnimationFrame(() => setLocaleState(detectedLocale));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
    document.documentElement.lang = nextLocale;
  }, []);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const t = useCallback((key: string, values?: Record<string, I18nValue>) => {
    let result = messages[locale][key] ?? key;
    for (const [name, value] of Object.entries(values ?? {})) result = result.replaceAll(`{${name}}`, String(value));
    return result;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return context;
}
