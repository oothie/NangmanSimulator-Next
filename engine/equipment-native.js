/* Scoped native equipment runtime. Original deterministic calculation code retained. */
export async function createEquipmentView({onOpen,onClose}={}){
 const host=globalThis.document.createElement('section');host.className='native-equipment-view';
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML="<style>\n.ne-document {\n    --bg-primary: #0c0d10;\n    --bg-secondary: #15171c;\n    --bg-card: #1a1d24;\n    --bg-card-hover: #22262f;\n    --border-color: #2c313c;\n    --border-accent: #6b7280;\n    --text-primary: #e8e4dc;\n    --text-secondary: #9ca3af;\n    --text-muted: #6b7280;\n    --accent: #a8a29e;\n    --white: #e5e7eb;\n    --white-dim: #9ca3af;\n    --green: #5fad6a;\n    --green-bright: #86d492;\n    --blue: #5b8fd4;\n    --blue-bright: #7eb0f0;\n    --purple: #9b6bc9;\n    --purple-bright: #c084fc;\n    --red: #e0746a;\n\n    --font-serif: 'Noto Serif SC', 'STSong', 'SimSun', serif;\n    --font-sans: 'Noto Sans SC', 'Microsoft YaHei', sans-serif;\n}\n\n* {\n    margin: 0;\n    padding: 0;\n    box-sizing: border-box;\n}\n\n.ne-document {\n    font-size: 16px;\n}\n\n.ne-document {\n    font-family: var(--font-sans);\n    background: var(--bg-primary);\n    color: var(--text-primary);\n    min-height: 100vh;\n    background-image:\n        radial-gradient(ellipse at 30% 0%, rgba(155, 107, 201, 0.06) 0%, transparent 45%),\n        radial-gradient(ellipse at 80% 100%, rgba(95, 173, 106, 0.04) 0%, transparent 40%);\n}\n\n.ne-document.modal-open {\n    overflow: hidden;\n}\n\n.app-container {\n    max-width: 760px;\n    margin: 0 auto;\n    padding: 0 1rem 2rem;\n}\n\n.save-sidebar {\n    position: fixed;\n    top: 7.5rem;\n    left: clamp(1rem, 3vw, 4rem);\n    z-index: 20;\n    width: 240px;\n    padding: 1rem;\n    background: rgba(26, 29, 36, 0.96);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.2);\n    backdrop-filter: blur(10px);\n}\n\n.save-sidebar-head {\n    margin-bottom: 0.55rem;\n    color: var(--text-secondary);\n    font-size: 0.75rem;\n}\n\n.save-sidebar-status {\n    min-height: 2.5rem;\n    margin-bottom: 0.75rem;\n    color: var(--purple-bright);\n    font-family: var(--font-serif);\n    font-size: 0.95rem;\n    font-weight: 700;\n    line-height: 1.45;\n    overflow-wrap: anywhere;\n}\n\n.save-sidebar-import {\n    width: 100%;\n}\n\n.save-version-label {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.65rem;\n    margin-bottom: 0.75rem;\n    color: var(--text-secondary);\n    font-size: 0.78rem;\n}\n\n.save-version-select {\n    min-width: 7.5rem;\n    padding: 0.35rem 0.45rem;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    font: inherit;\n}\n\n.save-sidebar-download {\n    width: 100%;\n    margin-top: 0.55rem;\n    border-color: rgba(155, 107, 201, 0.45);\n    background: rgba(155, 107, 201, 0.1);\n    color: var(--purple-bright);\n    text-decoration: none;\n}\n\n.save-sidebar-download[hidden] {\n    display: none;\n}\n\n.save-sidebar-download:hover {\n    border-color: var(--purple-bright);\n    background: rgba(155, 107, 201, 0.18);\n}\n\n.save-sidebar-hint {\n    margin-top: 0.65rem;\n    color: var(--text-muted);\n    font-size: 0.7rem;\n    line-height: 1.5;\n}\n\n.changelog-sidebar {\n    position: fixed;\n    top: 7.5rem;\n    right: clamp(1rem, 3vw, 4rem);\n    z-index: 15;\n    width: 240px;\n    height: 24rem;\n    max-height: calc(100vh - 9rem);\n    padding: 1rem;\n    overflow-y: auto;\n    overscroll-behavior: contain;\n    background: rgba(26, 29, 36, 0.96);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.2);\n    backdrop-filter: blur(10px);\n    scrollbar-color: var(--border-accent) transparent;\n    scrollbar-width: thin;\n}\n\n.changelog-header {\n    display: flex;\n    align-items: flex-end;\n    justify-content: space-between;\n    gap: 0.75rem;\n    padding-bottom: 0.75rem;\n    border-bottom: 1px solid var(--border-color);\n}\n\n.changelog-header h2 {\n    font-family: var(--font-serif);\n    font-size: 1.05rem;\n    letter-spacing: 0.08em;\n}\n\n.changelog-kicker {\n    color: var(--text-muted);\n    font-size: 0.68rem;\n    letter-spacing: 0.08em;\n}\n\n.changelog-entry {\n    padding: 0.85rem 0 0.15rem;\n}\n\n.changelog-entry + .changelog-entry {\n    margin-top: 0.7rem;\n    border-top: 1px solid var(--border-color);\n}\n\n.changelog-entry.is-current {\n    margin: 0.75rem -0.45rem 0;\n    padding: 0.75rem 0.45rem 0.2rem;\n    border: 1px solid rgba(155, 107, 201, 0.35);\n    border-radius: 8px;\n    background: linear-gradient(135deg, rgba(155, 107, 201, 0.13), rgba(95, 173, 106, 0.04));\n}\n\n.changelog-entry.is-current + .changelog-entry {\n    margin-top: 0.85rem;\n}\n\n.changelog-meta {\n    display: flex;\n    align-items: baseline;\n    justify-content: space-between;\n    gap: 0.65rem;\n}\n\n.changelog-meta h3 {\n    color: var(--purple-bright);\n    font-family: var(--font-serif);\n    font-size: 0.92rem;\n}\n\n.changelog-meta time {\n    color: var(--text-muted);\n    font-size: 0.66rem;\n    font-variant-numeric: tabular-nums;\n    white-space: nowrap;\n}\n\n.changelog-entry ul {\n    margin: 0.55rem 0 0 1rem;\n    color: var(--text-secondary);\n    font-size: 0.73rem;\n    line-height: 1.55;\n}\n\n.changelog-entry li + li {\n    margin-top: 0.28rem;\n}\n\n.changelog-entry li::marker {\n    color: var(--purple);\n}\n\n.sr-only {\n    position: absolute;\n    width: 1px;\n    height: 1px;\n    padding: 0;\n    margin: -1px;\n    overflow: hidden;\n    clip: rect(0, 0, 0, 0);\n    white-space: nowrap;\n    border: 0;\n}\n\n.app-header {\n    text-align: center;\n    padding: 2.25rem 1rem 1.25rem;\n}\n\n.sim-nav {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: center;\n    row-gap: 0.45rem;\n    margin-top: 0.75rem;\n    font-size: 0.9rem;\n    color: var(--text-muted);\n}\n\n.sim-nav a {\n    color: var(--text-secondary);\n    text-decoration: none;\n    transition: color 0.15s;\n}\n\n.sim-nav a:hover,\n.sim-nav a.active {\n    color: var(--purple-bright);\n}\n\n.nav-sep {\n    margin: 0 0.4rem;\n    color: var(--border-color);\n}\n\n.app-header h1 {\n    font-family: var(--font-serif);\n    font-size: 2rem;\n    font-weight: 700;\n    color: var(--text-primary);\n    letter-spacing: 0.2em;\n    margin-bottom: 0.35rem;\n}\n\n.app-header .subtitle {\n    font-family: var(--font-serif);\n    color: var(--text-secondary);\n    font-size: 0.85rem;\n    letter-spacing: 0.35em;\n}\n\n.app-header .app-version {\n    margin-left: 0.35em;\n    font-family: var(--font-sans);\n    font-size: 0.78em;\n    color: var(--text-muted);\n    letter-spacing: 0.04em;\n    vertical-align: middle;\n}\n\n.config-panel {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    padding: 1.15rem 1.25rem;\n    margin-bottom: 1.25rem;\n}\n\n.config-row {\n    display: flex;\n    gap: 1rem;\n    flex-wrap: wrap;\n    margin-bottom: 0.9rem;\n}\n\n.config-row:last-child {\n    margin-bottom: 0;\n}\n\n.config-group {\n    flex: 1;\n    min-width: 120px;\n}\n\n.config-group.grow {\n    flex: 2;\n}\n\n.config-group.import-group {\n    flex: 0 0 auto;\n    min-width: 110px;\n}\n\n.config-group label {\n    display: block;\n    font-size: 0.75rem;\n    color: var(--text-secondary);\n    margin-bottom: 0.35rem;\n}\n\n.config-group select,\n.config-group input {\n    width: 100%;\n    padding: 0.5rem 0.65rem;\n    background: var(--bg-secondary);\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    color: var(--text-primary);\n    font-family: var(--font-sans);\n    font-size: 0.88rem;\n    outline: none;\n}\n\n.config-group select:focus,\n.config-group input:focus {\n    border-color: var(--border-accent);\n}\n\n.vip-impact-hint {\n    margin: 0.45rem 0 0;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n    line-height: 1.55;\n}\n\n.save-key-row {\n    padding-top: 0.75rem;\n    border-top: 1px dashed var(--border-color);\n}\n\n.save-key-hint {\n    margin-top: 0.35rem;\n    color: var(--text-secondary);\n    font-size: 0.72rem;\n    line-height: 1.45;\n}\n\n.role-row[hidden] {\n    display: none !important;\n}\n\n.role-row {\n    padding: 0.75rem 0 0;\n    margin-top: 0.25rem;\n    border-top: 1px solid var(--border-color);\n    align-items: flex-end;\n}\n\n.bag-group {\n    display: flex;\n    flex-direction: column;\n    justify-content: flex-end;\n    text-align: right;\n    min-width: 100px;\n}\n\n.bag-label {\n    font-size: 0.72rem;\n    color: var(--text-secondary);\n    margin-bottom: 0.25rem;\n}\n\n.bag-value {\n    font-family: var(--font-serif);\n    font-size: 1.15rem;\n    font-weight: 700;\n    color: var(--purple-bright);\n}\n\n.zizhi-panel {\n    display: flex;\n    gap: 0.75rem;\n    align-items: center;\n    justify-content: space-between;\n    flex-wrap: wrap;\n    margin-top: 0.25rem;\n    padding-top: 0.9rem;\n    border-top: 1px solid var(--border-color);\n}\n\n.zz-stats {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.5rem;\n    flex: 1;\n}\n\n.zz-pill {\n    font-size: 0.78rem;\n    color: var(--text-secondary);\n    background: var(--bg-secondary);\n    border: 1px solid var(--border-color);\n    border-radius: 999px;\n    padding: 0.25rem 0.65rem;\n}\n\n.zz-pill b {\n    color: var(--text-primary);\n    font-weight: 600;\n    margin-left: 0.15rem;\n}\n\n.zz-pill.total {\n    border-color: rgba(155, 107, 201, 0.35);\n    color: var(--purple-bright);\n}\n\n.zz-pill.total b {\n    color: var(--purple-bright);\n}\n\n.btn-upgrade-zz {\n    border: 1px solid var(--border-color);\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    border-radius: 6px;\n    padding: 0.4rem 0.85rem;\n    font-size: 0.8rem;\n    cursor: pointer;\n    white-space: nowrap;\n}\n\n.btn-upgrade-zz:hover:not(:disabled) {\n    border-color: var(--blue);\n}\n\n.btn-upgrade-zz:disabled {\n    opacity: 0.55;\n    cursor: default;\n}\n\n.section-title {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.75rem;\n    margin-bottom: 0.9rem;\n}\n\n.section-heading {\n    font-family: var(--font-serif);\n    font-size: 1rem;\n    font-weight: 700;\n    letter-spacing: 0.12em;\n    color: var(--text-primary);\n}\n\n.section-actions {\n    display: flex;\n    gap: 0.5rem;\n    flex-shrink: 0;\n}\n\n.btn-text {\n    background: transparent;\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    color: var(--text-secondary);\n    font-size: 0.75rem;\n    padding: 0.2rem 0.65rem;\n    cursor: pointer;\n    line-height: 1.4;\n}\n\n.btn-text:hover {\n    color: var(--text-primary);\n    border-color: var(--border-accent);\n}\n\n.history-title {\n    margin-bottom: 0.75rem;\n}\n\n.talent-display {\n    margin-bottom: 1.25rem;\n}\n\n.talent-slots {\n    display: flex;\n    flex-direction: column;\n    gap: 0.65rem;\n}\n\n.talent-tip {\n    font-size: 0.72rem;\n    color: var(--text-muted);\n    line-height: 1.5;\n    margin: -0.35rem 0 0.75rem;\n}\n\n.talent-card {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    padding: 0.9rem 1.1rem;\n    display: flex;\n    align-items: center;\n    gap: 0.9rem;\n    position: relative;\n    overflow: hidden;\n}\n\n.talent-card.conflict {\n    border-color: rgba(224, 116, 106, 0.45);\n    background: linear-gradient(135deg, var(--bg-card), rgba(224, 116, 106, 0.06));\n}\n\n.talent-main {\n    flex: 1;\n    min-width: 0;\n    display: flex;\n    flex-direction: column;\n    gap: 0.2rem;\n}\n\n.talent-actions {\n    display: flex;\n    flex-direction: column;\n    gap: 0.35rem;\n    flex-shrink: 0;\n}\n\n.talent-bang {\n    color: var(--red);\n    font-style: normal;\n    font-weight: 900;\n    margin-left: 0.2rem;\n}\n\n.talent-conflict {\n    font-size: 0.7rem;\n    color: var(--red);\n}\n\n.talent-exchange-btn {\n    border: 1px solid rgba(155, 107, 201, 0.5);\n    background: rgba(155, 107, 201, 0.12);\n    color: var(--purple-bright);\n    border-radius: 5px;\n    padding: 0.28rem 0.55rem;\n    font-size: 0.72rem;\n    font-weight: 600;\n    cursor: pointer;\n}\n\n.talent-exchange-btn:hover {\n    background: rgba(155, 107, 201, 0.22);\n    border-color: var(--purple-bright);\n}\n\n.talent-card::before {\n    content: '';\n    position: absolute;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    width: 3px;\n}\n\n.talent-card.q1 { border-color: rgba(229, 231, 235, 0.18); }\n.talent-card.q1::before { background: var(--white-dim); }\n\n.talent-card.q2 { border-color: rgba(95, 173, 106, 0.35); }\n.talent-card.q2::before { background: var(--green); }\n\n.talent-card.q3 { border-color: rgba(91, 143, 212, 0.35); }\n.talent-card.q3::before { background: var(--blue); }\n\n.talent-card.q4 {\n    border-color: rgba(155, 107, 201, 0.45);\n    background: linear-gradient(135deg, var(--bg-card), rgba(155, 107, 201, 0.08));\n}\n.talent-card.q4::before { background: var(--purple-bright); }\n\n.talent-card.empty {\n    border-style: dashed;\n    justify-content: center;\n    min-height: 56px;\n    opacity: 0.55;\n    color: var(--text-muted);\n    font-size: 0.85rem;\n}\n.talent-card.empty::before { display: none; }\n\n.talent-card.locked {\n    background: rgba(155, 107, 201, 0.05);\n}\n\n.talent-name {\n    font-family: var(--font-serif);\n    font-weight: 700;\n    font-size: 0.98rem;\n    min-width: 5.5rem;\n}\n\n.talent-name.q1 { color: var(--white); }\n.talent-name.q2 { color: var(--green-bright); }\n.talent-name.q3 { color: var(--blue-bright); }\n.talent-name.q4 { color: var(--purple-bright); }\n\n.talent-desc {\n    font-size: 0.8rem;\n    color: var(--text-secondary);\n    line-height: 1.45;\n    flex: 1;\n}\n\n.talent-lock-btn {\n    background: none;\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    color: var(--text-muted);\n    padding: 0.28rem 0.55rem;\n    font-size: 0.72rem;\n    cursor: pointer;\n    flex-shrink: 0;\n}\n\n.talent-lock-btn:hover {\n    border-color: var(--border-accent);\n    color: var(--text-secondary);\n}\n\n.talent-lock-btn.locked {\n    background: rgba(155, 107, 201, 0.15);\n    border-color: rgba(155, 107, 201, 0.45);\n    color: var(--purple-bright);\n}\n\n@keyframes talentAppear {\n    from { opacity: 0; transform: translateY(6px); }\n    to { opacity: 1; transform: translateY(0); }\n}\n\n.talent-card.animate-in {\n    animation: talentAppear 0.28s ease-out forwards;\n}\n\n.action-panel {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    padding: 1.15rem 1.25rem;\n    margin-bottom: 1.25rem;\n}\n\n.action-buttons {\n    display: grid;\n    grid-template-columns: repeat(4, 1fr);\n    gap: 0.6rem;\n    margin-bottom: 1rem;\n}\n\n.btn {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    padding: 0.7rem 0.4rem;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    font-family: var(--font-sans);\n    font-size: 0.85rem;\n    font-weight: 600;\n    cursor: pointer;\n    transition: border-color 0.15s, background 0.15s;\n}\n\n.btn:hover {\n    border-color: var(--border-accent);\n    background: var(--bg-card-hover);\n}\n\n.btn-wash:hover { border-color: var(--green); }\n.btn-wash-multi:hover { border-color: var(--blue); }\n.btn-wash-auto:hover { border-color: var(--purple); }\n.btn-wash-gold {\n    border-color: rgba(155, 107, 201, 0.4);\n    background: linear-gradient(135deg, var(--bg-secondary), rgba(155, 107, 201, 0.12));\n}\n.btn-wash-gold:hover { border-color: var(--purple-bright); }\n\n.pity-bar {\n    display: flex;\n    align-items: center;\n    gap: 0.65rem;\n    margin-bottom: 0.65rem;\n}\n\n.pity-label {\n    font-size: 0.78rem;\n    color: var(--text-secondary);\n    white-space: nowrap;\n}\n\n.pity-track {\n    flex: 1;\n    height: 7px;\n    background: var(--bg-secondary);\n    border-radius: 4px;\n    overflow: hidden;\n    border: 1px solid var(--border-color);\n}\n\n.pity-fill {\n    height: 100%;\n    background: linear-gradient(90deg, #6d4d91, var(--purple-bright));\n    border-radius: 4px;\n    transition: width 0.25s ease;\n}\n\n.pity-text {\n    font-size: 0.78rem;\n    color: var(--purple-bright);\n    font-weight: 600;\n    min-width: 72px;\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.cost-info {\n    text-align: center;\n    font-size: 0.78rem;\n    color: var(--text-muted);\n}\n\n.archive-summary {\n    display: flex;\n    gap: 0.8rem;\n    align-items: stretch;\n    justify-content: space-between;\n    margin-bottom: 1.25rem;\n    padding: 0.9rem 1rem;\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    background: var(--bg-card);\n}\n\n.archive-summary-info {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(7rem, auto));\n    gap: clamp(1.25rem, 4vw, 3rem);\n    min-width: 0;\n}\n\n.archive-summary-item {\n    display: flex;\n    min-width: 0;\n    flex-direction: column;\n    justify-content: center;\n    gap: 0.25rem;\n}\n\n.archive-summary-item span {\n    color: var(--text-muted);\n    font-size: 0.7rem;\n}\n\n.archive-summary-item strong {\n    overflow: hidden;\n    color: var(--purple-bright);\n    font-family: var(--font-serif);\n    font-size: 0.95rem;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.archive-summary-actions {\n    display: flex;\n    align-items: center;\n    gap: 0.55rem;\n    flex: 0 0 auto;\n    justify-content: flex-end;\n    margin-left: auto;\n}\n\n.archive-summary-actions .btn-archive-action {\n    min-width: 5.5rem;\n    min-height: 2.75rem;\n    border-color: var(--border-color);\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    text-decoration: none;\n    transition: color 0.5s ease, border-color 0.5s ease, background-color 0.5s ease, box-shadow 0.5s ease;\n}\n\n.archive-summary-actions .btn-archive-action:hover {\n    border-color: var(--purple);\n    background: rgba(155, 107, 201, 0.1);\n}\n\n.archive-summary-actions .btn-archive-action.is-reset-success,\n.archive-summary-actions .btn-archive-action.is-reset-success:hover {\n    border-color: rgba(134, 212, 146, 0.75);\n    background: rgba(95, 173, 106, 0.18);\n    color: var(--green-bright);\n    box-shadow: 0 0 0 1px rgba(95, 173, 106, 0.12), 0 0 18px rgba(95, 173, 106, 0.1);\n}\n\n@container ne-equipment (max-width: 640px) {\n    .archive-summary {\n        flex-wrap: wrap;\n    }\n\n    .archive-summary-info {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n        gap: 0.75rem;\n        width: 100%;\n    }\n\n    .archive-summary-actions {\n        display: grid;\n        grid-template-columns: repeat(3, minmax(0, 1fr));\n        width: 100%;\n        margin-left: 0;\n    }\n\n    .archive-summary-actions .btn-archive-action {\n        min-width: 0;\n        width: 100%;\n    }\n}\n\n.auto-simulator-only {\n    display: none;\n}\n\n.ne-document.auto-simulator-view .auto-simulator-only {\n    display: block;\n}\n\n.ne-document.auto-simulator-view .wash-simulator-only {\n    display: none !important;\n}\n\n.ne-document.auto-simulator-view #simulatorConfigPanel {\n    display: none;\n}\n\n.ai-prediction-panel {\n    margin-bottom: 1.25rem;\n    padding: 1.2rem 1.25rem;\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    background: var(--bg-card);\n}\n\n.ai-prediction-title-row {\n    align-items: flex-start;\n}\n\n.ai-prediction-title-row .section-heading {\n    display: block;\n    margin-top: 0.2rem;\n    font-size: 1.08rem;\n}\n\n.ai-kicker {\n    color: var(--purple-bright);\n    font-size: 0.64rem;\n    letter-spacing: 0.16em;\n}\n\n.ai-local-note,\n.ai-target-count,\n.ai-route-strength {\n    display: inline-flex;\n    align-items: center;\n    min-height: 1.7rem;\n    padding: 0.2rem 0.55rem;\n    border: 1px solid rgba(95, 173, 106, 0.36);\n    border-radius: 999px;\n    background: rgba(95, 173, 106, 0.09);\n    color: var(--green-bright);\n    font-size: 0.7rem;\n    white-space: nowrap;\n}\n\n.ai-prediction-intro {\n    margin: -0.3rem 0 0.9rem;\n    color: var(--text-secondary);\n    font-size: 0.78rem;\n    line-height: 1.6;\n}\n\n.auto-wash-save-gate {\n    margin-bottom: 0.9rem;\n    padding: 0.8rem;\n    border: 1px solid rgba(91, 143, 212, 0.32);\n    border-radius: 9px;\n    background: rgba(91, 143, 212, 0.07);\n}\n\n.auto-wash-save-gate.auto-wash-role-only {\n    padding: 0;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n}\n\n.auto-wash-role-only .auto-wash-role-select {\n    max-width: 28rem;\n}\n\n.auto-wash-save-head,\n.auto-wash-save-head > div {\n    display: flex;\n    align-items: center;\n    gap: 0.65rem;\n}\n\n.auto-wash-save-head {\n    justify-content: space-between;\n    margin-bottom: 0.7rem;\n}\n\n.auto-wash-save-head strong,\n.auto-wash-save-head span {\n    display: block;\n}\n\n.auto-wash-save-head strong {\n    color: var(--text-primary);\n    font-size: 0.8rem;\n}\n\n.auto-wash-save-head span:not(.auto-step-number) {\n    margin-top: 0.16rem;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n}\n\n.auto-step-number {\n    display: inline-flex !important;\n    align-items: center;\n    justify-content: center;\n    flex: 0 0 auto;\n    width: 1.7rem;\n    height: 1.7rem;\n    border-radius: 50%;\n    background: rgba(91, 143, 212, 0.18);\n    color: var(--blue-bright) !important;\n    font-size: 0.65rem !important;\n}\n\n.auto-wash-import {\n    flex: 0 0 auto;\n    padding: 0.48rem 0.8rem;\n    cursor: pointer;\n    font-size: 0.72rem;\n}\n\n.auto-wash-role-grid {\n    display: grid;\n    grid-template-columns: minmax(13rem, 1.3fr) minmax(8rem, 0.7fr);\n    gap: 0.6rem;\n}\n\n.auto-wash-vip-hint {\n    grid-column: 1 / -1;\n}\n\n.auto-wash-role-select {\n    display: flex;\n    flex-direction: column;\n    gap: 0.35rem;\n    color: var(--text-secondary);\n    font-size: 0.7rem;\n}\n\n.auto-wash-role-select select {\n    width: 100%;\n    padding: 0.55rem 0.65rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    font: inherit;\n}\n\n.auto-wash-role-select select:disabled {\n    color: var(--text-muted);\n    cursor: not-allowed;\n}\n\n.auto-wash-pill-card {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.6rem;\n    padding: 0.6rem 0.7rem;\n    border: 1px solid rgba(155, 107, 201, 0.32);\n    border-radius: 7px;\n    background: rgba(155, 107, 201, 0.08);\n    color: var(--text-secondary);\n    font-size: 0.7rem;\n}\n\n.auto-wash-pill-card strong {\n    color: var(--purple-bright);\n    font-size: 1rem;\n    font-variant-numeric: tabular-nums;\n}\n\n.auto-wash-role-summary {\n    grid-column: 1 / -1;\n    color: var(--text-muted);\n    font-size: 0.69rem;\n    line-height: 1.55;\n}\n\n.ai-target-toolbar label:has(.auto-step-number) {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.45rem;\n}\n\n.ai-target-toolbar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.55rem;\n    margin-bottom: 0.65rem;\n    color: var(--text-secondary);\n    font-size: 0.76rem;\n}\n\n.ai-target-toolbar input {\n    flex: 1;\n    min-width: 11rem;\n    padding: 0.48rem 0.65rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    color: var(--text-primary);\n    font: inherit;\n}\n\n.ai-target-count {\n    margin-left: auto;\n    border-color: rgba(155, 107, 201, 0.4);\n    background: rgba(155, 107, 201, 0.1);\n    color: var(--purple-bright);\n}\n\n.ai-talent-choices {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.45rem;\n    max-height: 15rem;\n    padding: 0.65rem;\n    overflow-y: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 9px;\n    background: rgba(12, 13, 16, 0.45);\n    scrollbar-width: thin;\n    scrollbar-color: var(--border-accent) transparent;\n}\n\n.ai-talent-choice {\n    position: relative;\n    display: flex;\n    align-items: center;\n    min-height: 2.35rem;\n    padding: 0.45rem 0.6rem;\n    overflow: hidden;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    color: var(--text-secondary);\n    cursor: pointer;\n    font-size: 0.75rem;\n    line-height: 1.35;\n}\n\n.ai-talent-choice:hover {\n    border-color: var(--purple);\n    color: var(--text-primary);\n}\n\n.ai-talent-choice input {\n    position: absolute;\n    opacity: 0;\n    pointer-events: none;\n}\n\n.ai-talent-choice.is-selected {\n    border-color: var(--purple-bright);\n    background: rgba(155, 107, 201, 0.18);\n    color: var(--purple-bright);\n}\n\n.ai-talent-choice.is-hidden {\n    display: none;\n}\n\n.ai-selection-message {\n    min-height: 1.35rem;\n    margin-top: 0.45rem;\n    color: var(--text-muted);\n    font-size: 0.72rem;\n    line-height: 1.5;\n}\n\n.ai-selection-message.is-error {\n    color: var(--red);\n}\n\n.ai-search-settings {\n    margin-top: 0.55rem;\n    border-top: 1px dashed var(--border-color);\n    color: var(--text-secondary);\n}\n\n.ai-search-settings summary {\n    width: max-content;\n    padding: 0.65rem 0 0.45rem;\n    color: var(--blue-bright);\n    cursor: pointer;\n    font-size: 0.75rem;\n}\n\n.ai-settings-grid {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.55rem;\n}\n\n.wash-tree-settings .ai-settings-grid {\n    grid-template-columns: minmax(0, 24rem);\n}\n\n.ai-settings-grid label {\n    display: grid;\n    grid-template-columns: 1fr auto auto;\n    align-items: center;\n    gap: 0.35rem;\n    padding: 0.5rem 0.6rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    font-size: 0.72rem;\n}\n\n.ai-settings-grid input {\n    width: 4.5rem;\n    padding: 0.25rem 0.35rem;\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    background: var(--bg-primary);\n    color: var(--text-primary);\n    text-align: right;\n}\n\n.ai-search-settings > p {\n    margin-top: 0.45rem;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n    line-height: 1.5;\n}\n\n.ai-search-actions {\n    display: flex;\n    gap: 0.55rem;\n    margin-top: 0.8rem;\n}\n\n.btn-ai-predict {\n    flex: 1;\n    border-color: rgba(155, 107, 201, 0.6);\n    background: linear-gradient(135deg, rgba(155, 107, 201, 0.28), rgba(91, 143, 212, 0.14));\n    color: var(--purple-bright);\n}\n\n.btn-ai-predict:hover {\n    border-color: var(--purple-bright);\n    background: linear-gradient(135deg, rgba(155, 107, 201, 0.38), rgba(91, 143, 212, 0.2));\n}\n\n.btn-ai-predict:disabled,\n.ai-search-actions .btn:disabled {\n    cursor: wait;\n    opacity: 0.58;\n}\n\n.ai-search-progress {\n    margin-top: 0.8rem;\n}\n\n.ai-progress-head {\n    display: flex;\n    justify-content: space-between;\n    gap: 1rem;\n    margin-bottom: 0.35rem;\n    color: var(--text-secondary);\n    font-size: 0.72rem;\n}\n\n.ai-progress-track {\n    height: 8px;\n    overflow: hidden;\n    border: 1px solid var(--border-color);\n    border-radius: 999px;\n    background: var(--bg-secondary);\n}\n\n.ai-progress-fill {\n    width: 0;\n    height: 100%;\n    border-radius: inherit;\n    background: linear-gradient(90deg, var(--blue), var(--purple-bright));\n    transition: width 0.2s ease;\n}\n\n.ai-prediction-results {\n    margin-top: 0.9rem;\n}\n\n.ai-result-empty,\n.ai-result-error {\n    padding: 1rem;\n    border: 1px dashed var(--border-color);\n    border-radius: 8px;\n    color: var(--text-muted);\n    font-size: 0.76rem;\n    line-height: 1.55;\n    text-align: center;\n}\n\n.ai-result-error {\n    border-color: rgba(224, 116, 106, 0.4);\n    color: var(--red);\n}\n\n.ai-result-summary {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.5rem 0.75rem;\n    margin-bottom: 0.85rem;\n    color: var(--text-secondary);\n    font-size: 0.72rem;\n}\n\n.ai-result-summary strong {\n    color: var(--text-primary);\n}\n\n.ai-route-strength {\n    border-color: rgba(91, 143, 212, 0.42);\n    background: rgba(91, 143, 212, 0.1);\n    color: var(--blue-bright);\n}\n\n.ai-route-comparison {\n    display: grid;\n    gap: 0.45rem;\n    margin-bottom: 0.85rem;\n    padding: 0.75rem;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: var(--bg-secondary);\n}\n\n.ai-route-comparison h3 {\n    font-family: var(--font-serif);\n    font-size: 0.82rem;\n}\n\n.ai-compare-row {\n    display: grid;\n    grid-template-columns: 4.5rem minmax(0, 1fr) 5rem;\n    align-items: center;\n    gap: 0.55rem;\n    color: var(--text-secondary);\n    font-size: 0.7rem;\n}\n\n.ai-compare-track {\n    height: 9px;\n    overflow: hidden;\n    border-radius: 999px;\n    background: var(--bg-primary);\n}\n\n.ai-compare-bar {\n    min-width: 3px;\n    height: 100%;\n    border-radius: inherit;\n    background: var(--blue);\n}\n\n.ai-compare-row:first-of-type .ai-compare-bar {\n    background: var(--purple-bright);\n}\n\n.ai-compare-value {\n    color: var(--text-primary);\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.ai-route-result {\n    border: 1px solid var(--border-color);\n    border-radius: 9px;\n    background: rgba(12, 13, 16, 0.38);\n}\n\n.ai-route-result + .ai-route-result {\n    margin-top: 0.7rem;\n}\n\n.ai-route-result > summary {\n    display: grid;\n    grid-template-columns: auto 1fr auto;\n    align-items: center;\n    gap: 0.65rem;\n    padding: 0.75rem;\n    cursor: pointer;\n    list-style-position: inside;\n}\n\n.ai-route-rank {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    width: 2rem;\n    height: 2rem;\n    border-radius: 50%;\n    background: rgba(155, 107, 201, 0.18);\n    color: var(--purple-bright);\n    font-family: var(--font-serif);\n    font-weight: 700;\n}\n\n.ai-route-name {\n    min-width: 0;\n}\n\n.ai-route-name b,\n.ai-route-name span {\n    display: block;\n}\n\n.ai-route-name span {\n    margin-top: 0.2rem;\n    overflow: hidden;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.ai-route-total {\n    color: var(--purple-bright);\n    font-family: var(--font-serif);\n    font-size: 1.05rem;\n    text-align: right;\n    white-space: nowrap;\n}\n\n.ai-route-total small {\n    display: block;\n    color: var(--text-muted);\n    font-family: var(--font-sans);\n    font-size: 0.62rem;\n}\n\n.ai-route-body {\n    padding: 0 0.8rem 0.85rem;\n    border-top: 1px solid var(--border-color);\n}\n\n.ai-route-metrics {\n    display: grid;\n    grid-template-columns: repeat(5, minmax(0, 1fr));\n    gap: 0.45rem;\n    padding: 0.75rem 0;\n}\n\n.ai-route-metric {\n    padding: 0.55rem;\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    text-align: center;\n}\n\n.ai-route-metric b,\n.ai-route-metric span {\n    display: block;\n}\n\n.ai-route-metric b {\n    color: var(--text-primary);\n    font-family: var(--font-serif);\n    font-size: 0.98rem;\n}\n\n.ai-route-metric span {\n    margin-top: 0.15rem;\n    color: var(--text-muted);\n    font-size: 0.62rem;\n}\n\n.ai-route-metric.is-short b {\n    color: var(--red);\n}\n\n.ai-visual-heading {\n    margin: 0.35rem 0 0.55rem;\n    color: var(--text-secondary);\n    font-size: 0.72rem;\n}\n\n.ai-route-timeline {\n    display: flex;\n    gap: 0;\n    padding: 0.45rem 0 0.75rem;\n    overflow-x: auto;\n    scrollbar-width: thin;\n    scrollbar-color: var(--border-accent) transparent;\n}\n\n.ai-route-step-node {\n    position: relative;\n    flex: 0 0 9.5rem;\n    padding: 1.15rem 0.6rem 0.55rem;\n    border-top: 2px solid var(--border-accent);\n    color: var(--text-secondary);\n    font-size: 0.66rem;\n    line-height: 1.45;\n}\n\n.ai-route-step-node::before {\n    position: absolute;\n    top: -0.42rem;\n    left: 0.6rem;\n    width: 0.7rem;\n    height: 0.7rem;\n    border: 2px solid var(--bg-card);\n    border-radius: 50%;\n    background: var(--blue);\n    content: '';\n}\n\n.ai-route-step-node.is-exchange::before,\n.ai-route-step-node.is-upgrade::before {\n    background: var(--purple-bright);\n}\n\n.ai-route-step-node.is-verify::before {\n    background: var(--green-bright);\n}\n\n.ai-route-step-node b {\n    display: block;\n    margin-bottom: 0.15rem;\n    color: var(--text-primary);\n    font-size: 0.7rem;\n}\n\n.ai-route-step-node span {\n    display: block;\n}\n\n.ai-route-step-cost {\n    margin-top: 0.25rem;\n    color: var(--purple-bright);\n    font-variant-numeric: tabular-nums;\n}\n\n.ai-cost-bar {\n    display: flex;\n    min-height: 2.1rem;\n    overflow: hidden;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n}\n\n.ai-cost-segment {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    min-width: 2.5rem;\n    padding: 0.35rem;\n    border-right: 1px solid rgba(12, 13, 16, 0.35);\n    background: rgba(91, 143, 212, 0.34);\n    color: var(--text-primary);\n    font-size: 0.65rem;\n    text-align: center;\n}\n\n.ai-cost-segment:nth-child(2n) {\n    background: rgba(155, 107, 201, 0.34);\n}\n\n.ai-cost-legend {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.35rem 0.75rem;\n    margin: 0.4rem 0 0.75rem;\n    color: var(--text-muted);\n    font-size: 0.66rem;\n}\n\n.ai-operation-wrap {\n    overflow-x: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n}\n\n.ai-operation-table {\n    width: 100%;\n    min-width: 820px;\n    border-collapse: collapse;\n    font-size: 0.68rem;\n    line-height: 1.45;\n}\n\n.ai-operation-table th,\n.ai-operation-table td {\n    padding: 0.45rem 0.5rem;\n    border-bottom: 1px solid var(--border-color);\n    text-align: left;\n    vertical-align: top;\n}\n\n.ai-operation-table th {\n    background: var(--bg-secondary);\n    color: var(--text-secondary);\n    white-space: nowrap;\n}\n\n.ai-operation-table td:nth-child(n+4) {\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n    white-space: nowrap;\n}\n\n.ai-operation-table tr:last-child td {\n    border-bottom: 0;\n}\n\n.ai-operation-verify {\n    max-width: 13rem;\n    color: var(--green-bright);\n    white-space: normal !important;\n}\n\n.ai-route-footer {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.55rem;\n    margin-top: 0.65rem;\n}\n\n.ai-final-talents {\n    color: var(--text-secondary);\n    font-size: 0.7rem;\n    line-height: 1.5;\n}\n\n.ai-copy-route {\n    padding: 0.35rem 0.65rem;\n    font-size: 0.7rem;\n}\n\n.auto-mode-tabs {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.5rem;\n    margin: 0 0 0.95rem;\n    padding: 0.25rem;\n    border: 1px solid var(--border-color);\n    border-radius: 9px;\n    background: rgba(12, 13, 16, 0.5);\n}\n\n.auto-mode-switcher .auto-mode-tabs {\n    margin: 0;\n    padding: 0;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n}\n\n.auto-mode-tab {\n    flex: 0 0 clamp(8.5rem, 18vw, 10.5rem);\n    min-height: 2.5rem;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-primary);\n    color: var(--text-secondary);\n    cursor: pointer;\n    font: inherit;\n    font-size: 0.78rem;\n    font-weight: 600;\n    transition: background 0.15s, color 0.15s, border-color 0.15s;\n}\n\n.auto-mode-tab:hover {\n    border-color: var(--border-accent);\n    background: var(--bg-card-hover);\n    color: var(--text-primary);\n}\n\n.auto-mode-tab.is-active {\n    border-color: #4a3461;\n    background: #2b2236;\n    color: var(--purple-bright);\n}\n\n.auto-mode-panel[hidden] {\n    display: none !important;\n}\n\n.equip-auto-panel {\n    color: var(--text-secondary);\n}\n\n.equip-auto-snapshot-note {\n    display: flex;\n    align-items: center;\n    gap: 0.65rem;\n    margin-bottom: 0.8rem;\n    padding: 0.65rem 0.75rem;\n    border: 1px solid rgba(95, 173, 106, 0.35);\n    border-radius: 8px;\n    background: rgba(95, 173, 106, 0.08);\n    font-size: 0.72rem;\n    line-height: 1.5;\n}\n\n.equip-auto-snapshot-note strong {\n    flex: 0 0 auto;\n    color: var(--green-bright);\n}\n\n.jianwang-auto-panel {\n    color: var(--text-secondary);\n}\n\n.jianwang-auto-config-grid {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 0.65rem;\n}\n\n.jianwang-auto-config-grid label {\n    display: grid;\n    gap: 0.35rem;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n}\n\n.jianwang-auto-config-grid select,\n.jianwang-auto-config-grid input {\n    width: 100%;\n    min-width: 0;\n    min-height: 2.35rem;\n    padding: 0.4rem 0.5rem;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-primary);\n    color: var(--text-primary);\n    font: inherit;\n}\n\n.jianwang-auto-summary {\n    display: grid;\n    gap: 0.45rem;\n    padding: 0.8rem;\n    border: 1px solid rgba(95, 173, 106, 0.38);\n    border-radius: 9px;\n    background: rgba(95, 173, 106, 0.07);\n}\n\n.jianwang-auto-summary.is-limit {\n    border-color: rgba(211, 164, 78, 0.38);\n    background: rgba(211, 164, 78, 0.06);\n}\n\n.jianwang-auto-summary > div {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.55rem;\n}\n\n.jianwang-auto-summary p {\n    margin: 0;\n    color: var(--text-secondary);\n    font-size: 0.72rem;\n    line-height: 1.5;\n}\n\n.jianwang-auto-start-line {\n    color: var(--text-muted) !important;\n}\n\n.jianwang-auto-metrics {\n    display: grid;\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 0.45rem;\n    margin-top: 0.65rem;\n}\n\n.jianwang-auto-metrics > div {\n    display: grid;\n    gap: 0.15rem;\n    padding: 0.55rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    text-align: center;\n}\n\n.jianwang-auto-metrics b {\n    color: var(--purple-bright);\n    font-size: 0.86rem;\n}\n\n.jianwang-auto-metrics span {\n    color: var(--text-muted);\n    font-size: 0.6rem;\n}\n\n\n.jianwang-auto-resource-summary {\n    display: grid;\n    gap: 0.4rem;\n    margin-top: 0.55rem;\n    padding: 0.6rem 0.7rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: rgba(12, 13, 16, 0.28);\n}\n\n.jianwang-auto-resource-summary > div {\n    display: grid;\n    grid-template-columns: 6.5rem minmax(0, 1fr);\n    gap: 0.55rem;\n    align-items: start;\n}\n\n.jianwang-auto-resource-summary strong {\n    color: var(--purple-bright);\n    font-size: 0.66rem;\n}\n\n.jianwang-auto-resource-summary span,\n.jianwang-auto-compact-note {\n    color: var(--text-secondary);\n    font-size: 0.66rem;\n    line-height: 1.55;\n    overflow-wrap: anywhere;\n}\n\n.jianwang-auto-resource-summary.is-compact {\n    margin-top: 0.5rem;\n}\n\n.jianwang-auto-metrics.is-compact {\n    margin-top: 0.5rem;\n}\n\n.jianwang-auto-compact-note {\n    margin: 0.55rem 0 0;\n}\n\n.jianwang-auto-result-pager {\n    margin-top: 0.75rem !important;\n}\n\n.jianwang-auto-final {\n    display: grid;\n    gap: 0.35rem;\n    margin-top: 0.65rem;\n    padding: 0.65rem 0.75rem;\n    border: 1px solid rgba(155, 107, 201, 0.38);\n    border-radius: 8px;\n    background: rgba(155, 107, 201, 0.07);\n}\n\n.jianwang-auto-final strong {\n    color: var(--purple-bright);\n    font-size: 0.7rem;\n}\n\n.jianwang-auto-final span {\n    color: var(--text-primary);\n    font-size: 0.74rem;\n    line-height: 1.55;\n}\n\n.jianwang-auto-path-wrap {\n    margin-top: 0.75rem;\n}\n\n.jianwang-auto-path-wrap h3 {\n    margin: 0 0 0.45rem;\n    color: var(--text-primary);\n    font-size: 0.78rem;\n}\n\n.jianwang-auto-path {\n    display: grid;\n    gap: 0.45rem;\n    margin: 0;\n    padding: 0;\n    list-style: none;\n}\n\n.jianwang-auto-path-step {\n    padding: 0.6rem 0.7rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: rgba(12, 13, 16, 0.38);\n}\n\n.jianwang-auto-step-head {\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    gap: 0.4rem;\n    color: var(--text-primary);\n    font-size: 0.7rem;\n}\n\n.jianwang-auto-step-head span {\n    color: var(--green-bright);\n}\n\n.jianwang-auto-step-meta,\n.jianwang-auto-step-exts {\n    margin-top: 0.3rem;\n    color: var(--text-muted);\n    font-size: 0.64rem;\n    line-height: 1.5;\n    overflow-wrap: anywhere;\n}\n\n@container ne-equipment (max-width: 760px) {\n    .jianwang-auto-config-grid {\n        grid-template-columns: 1fr;\n    }\n\n    .jianwang-auto-metrics {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n}\n\n@container ne-equipment (max-width: 430px) {\n    .jianwang-auto-metrics {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n\n    .jianwang-auto-resource-summary > div {\n        grid-template-columns: 1fr;\n        gap: 0.2rem;\n    }\n}\n\n.equip-auto-section {\n    margin-top: 0.75rem;\n    padding-top: 0.75rem;\n    border-top: 1px dashed var(--border-color);\n}\n\n.equip-auto-section-head {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.65rem;\n    margin-bottom: 0.55rem;\n    list-style: none;\n    cursor: pointer;\n    user-select: none;\n}\n\n.equip-auto-section-head::-webkit-details-marker {\n    display: none;\n}\n\n.equip-auto-section-head::after {\n    content: '▾';\n    flex: 0 0 auto;\n    color: var(--text-muted);\n    font-size: 0.8rem;\n    transition: color 0.2s ease, transform 0.2s ease;\n}\n\n.equip-auto-section:not([open]) > .equip-auto-section-head {\n    margin-bottom: 0;\n}\n\n.equip-auto-section:not([open]) > .equip-auto-section-head::after {\n    transform: rotate(-90deg);\n}\n\n.equip-auto-section-head:hover::after,\n.equip-auto-section-head:focus-visible::after {\n    color: var(--purple-bright);\n}\n\n.equip-auto-section-head:focus-visible {\n    outline: 1px solid var(--purple-border);\n    outline-offset: 0.25rem;\n    border-radius: 4px;\n}\n\n.equip-auto-section-head > div {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n}\n\n.equip-auto-section-head > div > span {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    width: 1.7rem;\n    height: 1.7rem;\n    border-radius: 50%;\n    background: rgba(91, 143, 212, 0.16);\n    color: var(--blue-bright);\n    font-size: 0.65rem;\n}\n\n.equip-auto-section-head strong {\n    color: var(--text-primary);\n    font-size: 0.78rem;\n}\n\n.equip-auto-section-head > .ai-target-count {\n    margin-left: auto;\n}\n\n.equip-auto-choice-grid {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.45rem;\n    max-height: 13rem;\n    padding: 0.55rem;\n    overflow-y: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: rgba(12, 13, 16, 0.38);\n}\n\n.equip-auto-choice {\n    position: relative;\n    display: flex;\n    align-items: center;\n    min-height: 2.25rem;\n    padding: 0.4rem 0.55rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    color: var(--text-secondary);\n    cursor: pointer;\n    font-size: 0.71rem;\n    line-height: 1.35;\n}\n\n.equip-auto-choice:hover {\n    border-color: var(--blue);\n    color: var(--text-primary);\n}\n\n.equip-auto-choice input,\n.equip-auto-paper-check input {\n    position: absolute;\n    opacity: 0;\n    pointer-events: none;\n}\n\n.equip-auto-choice.is-selected {\n    border-color: var(--purple-bright);\n    background: rgba(155, 107, 201, 0.16);\n    color: var(--purple-bright);\n}\n\n.equip-auto-paper-card.is-incompatible {\n    border-color: rgba(213, 106, 99, 0.34);\n    background: rgba(213, 106, 99, 0.045);\n}\n\n.equip-auto-paper-props {\n    color: var(--text-muted);\n    line-height: 1.45;\n}\n\n.equip-auto-paper-card.is-incompatible .equip-auto-paper-props {\n    color: var(--red-bright);\n}\n\n.equip-auto-skipped-branches {\n    margin-top: 0.7rem;\n    padding: 0.6rem 0.75rem;\n    border: 1px dashed rgba(213, 106, 99, 0.38);\n    border-radius: 8px;\n    color: var(--text-secondary);\n    font-size: 0.7rem;\n    line-height: 1.6;\n}\n\n.equip-auto-skipped-branches summary {\n    color: var(--red-bright);\n    cursor: pointer;\n}\n\n.equip-auto-paper-toolbar {\n    margin-bottom: 0.5rem;\n}\n\n.equip-auto-paper-list {\n    display: grid;\n    gap: 0.5rem;\n    max-height: 25rem;\n    padding: 0.55rem;\n    overflow-y: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: rgba(12, 13, 16, 0.38);\n}\n\n.equip-auto-paper-card {\n    display: grid;\n    grid-template-columns: minmax(12rem, 0.9fr) minmax(0, 1.6fr);\n    gap: 0.65rem;\n    padding: 0.55rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n}\n\n.equip-auto-paper-card.is-selected {\n    border-color: rgba(155, 107, 201, 0.6);\n    box-shadow: inset 3px 0 rgba(155, 107, 201, 0.55);\n}\n\n.equip-auto-paper-card.is-hidden {\n    display: none;\n}\n\n.equip-auto-paper-check {\n    position: relative;\n    display: flex;\n    flex-direction: column;\n    justify-content: center;\n    gap: 0.2rem;\n    padding: 0.35rem;\n    cursor: pointer;\n}\n\n.equip-auto-paper-check strong {\n    color: var(--text-primary);\n    font-size: 0.74rem;\n}\n\n.equip-auto-paper-check span {\n    color: var(--text-muted);\n    font-size: 0.65rem;\n}\n\n.equip-auto-paper-card.is-selected .equip-auto-paper-check strong {\n    color: var(--purple-bright);\n}\n\n.equip-auto-paper-config {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: 0.45rem;\n}\n\n.equip-auto-paper-config[hidden] {\n    display: none;\n}\n\n.equip-auto-attach-field {\n    display: grid;\n    min-width: 0;\n    gap: 0.25rem;\n    color: var(--text-muted);\n    font-size: 0.64rem;\n}\n\n.equip-auto-field-label {\n    line-height: 1.35;\n}\n\n.equip-auto-attach-picker {\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    background: var(--bg-primary);\n}\n\n.equip-auto-attach-options {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));\n    align-content: start;\n    gap: 0.2rem;\n    max-height: 6.25rem;\n    padding: 0.3rem;\n    overflow-y: auto;\n}\n\n.equip-auto-attach-option {\n    display: flex;\n    min-width: 0;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.3rem;\n    padding: 0.3rem 0.38rem;\n    border: 1px solid var(--border-color);\n    border-radius: 4px;\n    background: var(--bg-secondary);\n    color: var(--text-secondary);\n    cursor: pointer;\n    font: inherit;\n    text-align: left;\n}\n\n.equip-auto-attach-option span {\n    min-width: 0;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.equip-auto-attach-option small {\n    flex: 0 0 auto;\n    color: var(--text-muted);\n    font-size: 0.55rem;\n}\n\n.equip-auto-attach-option:hover,\n.equip-auto-attach-option:focus-visible {\n    border-color: var(--purple-bright);\n    color: var(--text-primary);\n    outline: none;\n}\n\n.equip-auto-attach-option.is-selected {\n    border-color: rgba(155, 107, 201, 0.55);\n    background: rgba(155, 107, 201, 0.15);\n    color: var(--purple-bright);\n}\n\n.equip-auto-attach-option.is-available:hover,\n.equip-auto-attach-option.is-available:focus-visible {\n    background: rgba(95, 154, 218, 0.12);\n}\n\n.equip-auto-attach-empty {\n    align-self: center;\n    padding: 0.65rem 0.3rem;\n    color: var(--text-muted);\n    text-align: center;\n}\n\n.equip-auto-help {\n    margin-top: 0.4rem;\n    color: var(--text-muted);\n    font-size: 0.66rem;\n    line-height: 1.5;\n}\n\n.equip-auto-property-grid {\n    max-height: none;\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n}\n\n.equip-auto-settings {\n    margin-top: 0.8rem;\n}\n\n.equip-auto-settings .ai-settings-grid {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n\n.equip-auto-settings > p {\n    margin-top: 0.45rem;\n    color: var(--text-muted);\n    font-size: 0.68rem;\n    line-height: 1.5;\n}\n\n.equip-auto-attachment-stage {\n    color: var(--text-muted);\n    font-size: 0.62rem;\n    font-weight: 400;\n}\n\n@container ne-equipment (max-width: 900px) {\n    .equip-auto-settings .ai-settings-grid {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n}\n\n@container ne-equipment (max-width: 640px) {\n    .equip-auto-settings .ai-settings-grid {\n        grid-template-columns: 1fr;\n    }\n}\n\n.equip-auto-candidate {\n    border: 1px solid var(--border-color);\n    border-radius: 9px;\n    background: rgba(12, 13, 16, 0.4);\n}\n\n.equip-auto-candidate + .equip-auto-candidate {\n    margin-top: 0.65rem;\n}\n\n.equip-auto-candidate > summary {\n    display: grid;\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: center;\n    gap: 0.65rem;\n    padding: 0.75rem;\n    cursor: pointer;\n}\n\n.equip-auto-rating {\n    display: inline-flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    width: 3.4rem;\n    min-height: 2.6rem;\n    padding: 0.3rem 0.2rem;\n    border: 1px solid var(--rating-border);\n    border-radius: 8px;\n    background: var(--rating-bg);\n    color: var(--rating-color);\n    line-height: 1.05;\n}\n\n.equip-auto-rating strong {\n    font-size: 0.72rem;\n}\n\n.equip-auto-rating small {\n    margin-top: 0.2rem;\n    color: inherit;\n    font-size: 0.6rem;\n    font-variant-numeric: tabular-nums;\n}\n\n.equip-auto-rating.is-red {\n    --rating-color: #ff8a80;\n    --rating-bg: rgba(224, 116, 106, 0.22);\n    --rating-border: rgba(255, 110, 98, 0.68);\n}\n\n.equip-auto-rating.is-gold {\n    --rating-color: #f3cb70;\n    --rating-bg: rgba(243, 203, 112, 0.18);\n    --rating-border: rgba(243, 203, 112, 0.55);\n}\n\n.equip-auto-rating.is-purple {\n    --rating-color: #d58cff;\n    --rating-bg: rgba(213, 140, 255, 0.17);\n    --rating-border: rgba(213, 140, 255, 0.5);\n}\n\n.equip-auto-rating.is-blue {\n    --rating-color: #75baff;\n    --rating-bg: rgba(117, 186, 255, 0.16);\n    --rating-border: rgba(117, 186, 255, 0.48);\n}\n\n.equip-auto-rating.is-green {\n    --rating-color: #73d69a;\n    --rating-bg: rgba(115, 214, 154, 0.15);\n    --rating-border: rgba(115, 214, 154, 0.45);\n}\n\n.equip-auto-rating.is-white {\n    --rating-color: #eef1f7;\n    --rating-bg: rgba(238, 241, 247, 0.1);\n    --rating-border: rgba(238, 241, 247, 0.38);\n}\n\n.equip-auto-candidate-title > b,\n.equip-auto-candidate-title > .equip-auto-candidate-meta {\n    display: block;\n}\n\n.equip-auto-candidate-title b {\n    color: var(--text-primary);\n    font-size: 0.76rem;\n}\n\n.equip-auto-candidate-meta {\n    display: flex !important;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.18rem 0.45rem;\n    margin-top: 0.18rem;\n}\n\n.equip-auto-candidate-meta > span {\n    color: var(--text-muted);\n    font-size: 0.65rem;\n}\n\n.equip-auto-equip-summary {\n    color: var(--blue-bright) !important;\n}\n\n.equip-auto-location-summary {\n    color: var(--text-secondary) !important;\n}\n\n.equip-auto-max-summary,\n.equip-auto-region-summary {\n    display: inline-flex;\n    align-items: baseline;\n    gap: 0.2rem;\n}\n\n.equip-auto-max-summary strong,\n.equip-auto-max-value {\n    color: var(--purple-bright);\n}\n\n.equip-auto-max-summary strong.is-red { color: #ff8a80; }\n.equip-auto-max-summary strong.is-gold { color: #f3cb70; }\n.equip-auto-max-summary strong.is-purple { color: #d58cff; }\n.equip-auto-max-summary strong.is-blue { color: #75baff; }\n.equip-auto-max-summary strong.is-green { color: #73d69a; }\n.equip-auto-max-summary strong.is-white { color: #eef1f7; }\n\n.equip-auto-summary-separator {\n    color: var(--text-muted);\n}\n\n.equip-auto-region-summary strong,\n.equip-auto-region-card {\n    color: #d9b96e;\n}\n\n.equip-auto-region-summary.is-empty {\n    color: var(--text-muted);\n}\n\n.equip-auto-candidate-body {\n    padding: 0 0.75rem 0.8rem;\n    border-top: 1px solid var(--border-color);\n}\n\n.equip-auto-detail-grid {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    grid-auto-rows: 1fr;\n    gap: 0.45rem;\n    padding: 0.7rem 0;\n}\n\n.equip-auto-detail-card {\n    height: 100%;\n    padding: 0.55rem;\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    font-size: 0.67rem;\n    line-height: 1.55;\n}\n\n.equip-auto-detail-card strong {\n    display: block;\n    margin-bottom: 0.2rem;\n    color: var(--text-secondary);\n}\n\n.equip-auto-material-cost {\n    display: grid;\n    align-content: start;\n    gap: 0.28rem;\n}\n\n.equip-auto-cost-items {\n    color: var(--green-bright);\n    font-weight: 500;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.35rem 0.8rem;\n}\n\n.equip-auto-cost-items > span {\n    white-space: nowrap;\n}\n\n.equip-auto-refine-card,\n.equip-auto-attach-card {\n    margin-bottom: 0.55rem;\n    padding: 0.6rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n    font-size: 0.67rem;\n    line-height: 1.55;\n}\n\n.equip-auto-refine-title {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.4rem;\n    margin-bottom: 0.35rem;\n}\n\n.equip-auto-refine-title strong {\n    color: var(--purple-bright);\n}\n\n.equip-auto-slot-list {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.35rem;\n    margin-bottom: 0.4rem;\n}\n\n.equip-auto-slot-list span {\n    padding: 0.35rem;\n    border-radius: 5px;\n    background: rgba(12, 13, 16, 0.5);\n}\n\n.equip-auto-cost-line {\n    color: var(--green-bright);\n}\n\n.equip-auto-total-cost-line {\n    margin-top: 0.28rem;\n    padding-top: 0.28rem;\n    border-top: 1px dashed var(--border-color);\n    color: var(--blue-bright);\n    font-weight: 600;\n}\n\n.equip-auto-attachment-maxima {\n    display: grid;\n    gap: 0.35rem;\n}\n\n.equip-auto-attachment-maximum {\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    gap: 0.35rem 0.75rem;\n    padding: 0.35rem 0.45rem;\n    border-radius: 5px;\n    background: rgba(12, 13, 16, 0.5);\n}\n\n.equip-auto-attachment-value {\n    color: var(--blue);\n    text-align: right;\n}\n\n.equip-auto-attach-sequence {\n    display: grid;\n    grid-template-columns: repeat(auto-fill, minmax(5.6rem, 1fr));\n    gap: 0.4rem;\n    max-height: 12rem;\n    margin-top: 0.45rem;\n    padding: 0.5rem;\n    overflow-y: auto;\n    border-radius: 5px;\n    background: rgba(12, 13, 16, 0.5);\n    list-style: none;\n    font-variant-numeric: tabular-nums;\n}\n\n.equip-auto-attach-sequence-item {\n    position: relative;\n    display: grid;\n    align-content: center;\n    min-height: 3.6rem;\n    padding: 0.45rem 0.55rem;\n    overflow: hidden;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: rgba(25, 28, 35, 0.78);\n}\n\n.equip-auto-attach-sequence-item.is-maximum {\n    border-color: rgba(192, 132, 252, 0.72);\n    background: linear-gradient(145deg, rgba(155, 107, 201, 0.22), rgba(25, 28, 35, 0.86));\n}\n\n.equip-auto-attach-sequence-item.is-rating-white {\n    background: rgba(238, 241, 247, 0.08);\n}\n\n.equip-auto-attach-sequence-item.is-rating-green {\n    background: rgba(115, 214, 154, 0.15);\n}\n\n.equip-auto-attach-sequence-item.is-rating-blue {\n    background: rgba(117, 186, 255, 0.17);\n}\n\n.equip-auto-attach-sequence-item.is-rating-purple {\n    background: rgba(213, 140, 255, 0.18);\n}\n\n.equip-auto-attach-sequence-item.is-rating-gold {\n    background: rgba(243, 203, 112, 0.2);\n}\n\n.equip-auto-attach-sequence-item.is-rating-red {\n    background: rgba(224, 116, 106, 0.24);\n}\n\n.equip-auto-attach-sequence-index {\n    color: var(--text-muted);\n    font-size: 0.58rem;\n    line-height: 1.2;\n}\n\n.equip-auto-attach-sequence-prop {\n    margin-top: 0.18rem;\n    color: var(--blue-bright);\n    font-size: 0.58rem;\n    line-height: 1.2;\n}\n\n.equip-auto-attach-sequence-value {\n    margin-top: 0.12rem;\n    color: var(--text-primary);\n    font-size: 0.82rem;\n    line-height: 1.25;\n}\n\n.equip-auto-attach-sequence-badge {\n    position: absolute;\n    top: 0.28rem;\n    right: 0.35rem;\n    color: var(--purple-bright);\n    font-size: 0.52rem;\n    line-height: 1;\n}\n\n.equip-auto-crafted-special {\n    border-color: rgba(205, 166, 78, 0.5);\n    background: rgba(205, 166, 78, 0.07);\n}\n\n.equip-auto-crafted-special-value {\n    margin-top: 0.4rem;\n    color: #d6b75f;\n}\n\n.equip-auto-manual-attach-controls {\n    display: grid;\n    grid-template-columns: minmax(10rem, auto) minmax(10rem, 1fr) auto;\n    align-items: stretch;\n    gap: 0.45rem;\n    margin: 0.55rem 0;\n}\n\n.equip-auto-manual-stage {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 0.25rem;\n}\n\n.equip-auto-manual-stage button,\n.equip-auto-manual-attach-controls label {\n    min-height: 2.4rem;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-secondary);\n    color: var(--text-secondary);\n    font: inherit;\n}\n\n.equip-auto-manual-stage button {\n    min-width: 5rem;\n    padding: 0.4rem 0.7rem;\n    cursor: pointer;\n}\n\n.equip-auto-manual-stage button:hover,\n.equip-auto-manual-stage button:focus-visible,\n.equip-auto-manual-stage button.is-active {\n    border-color: rgba(155, 107, 201, 0.65);\n    color: var(--purple-bright);\n    outline: none;\n}\n\n.equip-auto-manual-stage button.is-active {\n    background: rgba(155, 107, 201, 0.14);\n}\n\n.equip-auto-manual-attach-controls label {\n    display: grid;\n    grid-template-columns: 1fr auto auto;\n    align-items: center;\n    gap: 0.35rem;\n    padding: 0.35rem 0.55rem;\n}\n\n.equip-auto-manual-attach-count {\n    width: 4.5rem;\n    padding: 0.3rem 0.4rem;\n}\n\n.equip-auto-manual-attach-button {\n    min-width: 8.5rem;\n}\n\n.equip-auto-manual-attach-hint,\n.equip-auto-manual-attach.is-unavailable p {\n    margin: 0.35rem 0 0.55rem;\n    color: var(--text-muted);\n    font-size: 0.66rem;\n    line-height: 1.5;\n}\n\n@container ne-equipment (max-width: 760px) {\n    .equip-auto-attach-sequence {\n        grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr));\n        max-height: 16rem;\n    }\n\n    .equip-auto-manual-attach-controls {\n        grid-template-columns: 1fr;\n    }\n\n    .equip-auto-manual-attach-button {\n        width: 100%;\n    }\n}\n\n.equip-auto-candidate-list {\n    margin-top: 0.75rem;\n}\n\n.equip-auto-result-count {\n    margin: 0;\n    padding: 0.5rem 0;\n    border-bottom: 1px solid var(--border-color);\n    color: var(--text-secondary);\n    font-size: 0.68rem;\n}\n\n.equip-auto-result-toolbar,\n.pager-bar.equip-auto-result-pager {\n    margin: 0.85rem 0 0.25rem;\n    padding: 0.55rem 0.65rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: var(--bg-secondary);\n}\n\n.equip-auto-result-toolbar {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n}\n\n.pager-bar.equip-auto-result-pager {\n    display: flex;\n    margin-top: 0.75rem;\n}\n\n.equip-auto-result-filters,\n.equip-auto-pager-controls {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.55rem 0.75rem;\n    width: 100%;\n}\n\n.equip-auto-result-filters {\n    padding-bottom: 0.55rem;\n    border-bottom: 1px solid var(--border-color);\n}\n\n.equip-auto-result-filters label {\n    display: grid;\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: center;\n    gap: 0.45rem;\n    flex: 1 1 0;\n    width: 0;\n    min-width: min(100%, 11rem);\n    color: var(--text-secondary);\n}\n\n.equip-auto-result-filters select {\n    width: 100%;\n    min-width: 0;\n}\n\n.equip-auto-pager-controls .pager-size {\n    margin-left: auto;\n}\n\n.equip-auto-pager-button {\n    min-width: 4.5rem;\n    padding: 0.35rem 0.75rem;\n    border-radius: 5px;\n    font-size: 0.78rem;\n}\n\n.equip-auto-pager-button:disabled {\n    cursor: not-allowed;\n    opacity: 0.45;\n}\n\n@container ne-equipment (max-width: 640px) {\n    .equip-auto-result-filters {\n        display: grid;\n        grid-template-columns: 1fr;\n    }\n\n    .equip-auto-result-filters label {\n        grid-template-columns: 4.5rem minmax(0, 1fr);\n        width: auto;\n        min-width: 0;\n    }\n\n    .equip-auto-pager-controls .meta-text {\n        width: 100%;\n    }\n\n    .pager-bar.equip-auto-result-pager .pager-size {\n        width: 100%;\n        margin-left: 0;\n    }\n}\n\n.stats-panel {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    padding: 1.15rem 1.25rem;\n    margin-bottom: 1.25rem;\n}\n\n.stats-grid {\n    display: grid;\n    grid-template-columns: repeat(4, 1fr);\n    gap: 0.6rem;\n    margin-bottom: 1rem;\n}\n\n.stat-card {\n    text-align: center;\n    padding: 0.7rem 0.4rem;\n    background: var(--bg-secondary);\n    border-radius: 8px;\n    border: 1px solid var(--border-color);\n}\n\n.stat-value {\n    font-family: var(--font-serif);\n    font-size: 1.35rem;\n    font-weight: 700;\n    font-variant-numeric: tabular-nums;\n}\n\n.stat-value.purple { color: var(--purple-bright); }\n\n.stat-label {\n    font-size: 0.7rem;\n    color: var(--text-secondary);\n    margin-top: 0.2rem;\n}\n\n.quality-stats {\n    display: flex;\n    flex-direction: column;\n    gap: 0.45rem;\n}\n\n.quality-bar {\n    display: flex;\n    align-items: center;\n    gap: 0.65rem;\n}\n\n.quality-label {\n    font-size: 0.78rem;\n    font-weight: 600;\n    min-width: 1.5rem;\n    text-align: center;\n}\n\n.quality-label.q1 { color: var(--white); }\n.quality-label.q2 { color: var(--green); }\n.quality-label.q3 { color: var(--blue); }\n.quality-label.q4 { color: var(--purple); }\n\n.quality-track {\n    flex: 1;\n    height: 5px;\n    background: var(--bg-secondary);\n    border-radius: 3px;\n    overflow: hidden;\n}\n\n.quality-fill {\n    height: 100%;\n    border-radius: 3px;\n    transition: width 0.4s ease;\n}\n\n.quality-fill.q1 { background: var(--white-dim); }\n.quality-fill.q2 { background: var(--green); }\n.quality-fill.q3 { background: var(--blue); }\n.quality-fill.q4 { background: var(--purple-bright); }\n\n.quality-count {\n    font-size: 0.75rem;\n    color: var(--text-secondary);\n    min-width: 72px;\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.btn-reset {\n    display: inline-flex;\n    padding: 0.45rem 1.5rem;\n    border: 1px solid rgba(224, 116, 106, 0.35);\n    border-radius: 6px;\n    background: rgba(224, 116, 106, 0.08);\n    color: var(--red);\n    font-size: 0.82rem;\n    cursor: pointer;\n}\n\n.btn-reset:hover {\n    background: rgba(224, 116, 106, 0.15);\n}\n\n.history-panel {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 10px;\n    padding: 1.15rem 1.25rem;\n    margin-bottom: 1.5rem;\n}\n\n.history-log {\n    max-height: 340px;\n    overflow-y: auto;\n    font-size: 0.8rem;\n    line-height: 1.7;\n    color: var(--text-secondary);\n    scrollbar-width: thin;\n    scrollbar-color: #3a4150 transparent;\n}\n\n.history-log::-webkit-scrollbar { width: 6px; }\n.history-log::-webkit-scrollbar-track { background: transparent; }\n.history-log::-webkit-scrollbar-thumb {\n    background: #3a4150;\n    border-radius: 3px;\n}\n.history-log::-webkit-scrollbar-thumb:hover { background: #525b6e; }\n\n.pager-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.55rem 0.75rem;\n    margin-top: 0.65rem;\n    padding: 0.45rem 0;\n    font-size: 0.82rem;\n    color: var(--text-muted);\n}\n.pager-bar[hidden] {\n    display: none !important;\n}\n.pager-bar .pager-size {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.35rem;\n    margin-left: auto;\n}\n.pager-bar select {\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 4px;\n    padding: 0.25rem 0.4rem;\n    font-family: var(--font-sans);\n}\n.pager-bar .meta-text {\n    font-size: 0.8rem;\n    color: var(--text-muted);\n}\n\n.log-empty {\n    text-align: center;\n    color: var(--text-muted);\n    padding: 1.75rem;\n}\n\n.log-entry {\n    padding: 0.4rem 0;\n    border-bottom: 1px solid rgba(44, 49, 60, 0.7);\n    display: flex;\n    gap: 0.5rem;\n    align-items: baseline;\n    flex-wrap: wrap;\n}\n\n.log-entry.log-purple {\n    background: rgba(155, 107, 201, 0.08);\n    margin: 0 -0.35rem;\n    padding-left: 0.35rem;\n    padding-right: 0.35rem;\n    border-radius: 4px;\n}\n\n.log-entry.log-pity-hit {\n    background: rgba(155, 107, 201, 0.14);\n}\n\n.log-entry.log-exchange {\n    background: rgba(91, 143, 212, 0.1);\n}\n\n.log-num {\n    color: var(--text-muted);\n    font-variant-numeric: tabular-nums;\n    min-width: 2.4rem;\n}\n\n.log-talents {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.35rem;\n    flex: 1;\n    min-width: 140px;\n}\n\n.log-talent {\n    padding: 0.08rem 0.45rem;\n    border-radius: 4px;\n    font-size: 0.74rem;\n    font-weight: 500;\n}\n\n.log-talent.q1 { background: rgba(229, 231, 235, 0.1); color: var(--white); }\n.log-talent.q2 { background: rgba(95, 173, 106, 0.15); color: var(--green-bright); }\n.log-talent.q3 { background: rgba(91, 143, 212, 0.15); color: var(--blue-bright); }\n.log-talent.q4 { background: rgba(155, 107, 201, 0.2); color: var(--purple-bright); font-weight: 700; }\n\n.log-tags {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.3rem;\n    margin-left: auto;\n    justify-content: flex-end;\n}\n\n.log-tag {\n    font-size: 0.68rem;\n    white-space: nowrap;\n    color: var(--text-muted);\n}\n\n.log-tag.pity { color: var(--purple-bright); font-weight: 700; }\n.log-tag.purple { color: var(--purple-bright); }\n.log-tag.gap { color: var(--green-bright); font-weight: 600; }\n.log-tag.meta { color: var(--text-secondary); }\n\n.app-footer {\n    text-align: center;\n    padding: 0.5rem 0 1.5rem;\n    color: var(--text-muted);\n    font-size: 0.72rem;\n}\n\n.app-footer a {\n    color: var(--purple-bright);\n}\n\n@container ne-equipment (max-width: 640px) {\n    .auto-wash-save-head {\n        align-items: flex-start;\n    }\n\n    .auto-wash-role-grid {\n        grid-template-columns: 1fr;\n    }\n\n    .auto-wash-role-summary {\n        grid-column: auto;\n    }\n\n    .app-header h1 { font-size: 1.6rem; letter-spacing: 0.12em; }\n    .action-buttons { grid-template-columns: repeat(2, 1fr); }\n    .stats-grid { grid-template-columns: repeat(2, 1fr); }\n    .talent-card { flex-wrap: wrap; }\n    .talent-main { min-width: 100%; }\n    .talent-actions { flex-direction: row; width: 100%; justify-content: flex-end; }\n    .ai-prediction-panel { padding: 1rem 0.85rem; }\n    .ai-prediction-title-row { flex-direction: column; }\n    .ai-target-count { margin-left: 0; }\n    .ai-talent-choices { grid-template-columns: repeat(2, minmax(0, 1fr)); max-height: 18rem; }\n    .ai-settings-grid { grid-template-columns: 1fr; }\n    .ai-route-result > summary { grid-template-columns: auto minmax(0, 1fr); }\n    .ai-route-total { grid-column: 2; text-align: left; }\n    .ai-route-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .ai-route-timeline { display: block; overflow: visible; padding-left: 0.35rem; }\n    .ai-route-step-node {\n        min-height: 4.2rem;\n        padding: 0.2rem 0.5rem 0.75rem 1.2rem;\n        border-top: 0;\n        border-left: 2px solid var(--border-accent);\n    }\n    .ai-route-step-node::before { top: 0.15rem; left: -0.45rem; }\n    .ai-compare-row { grid-template-columns: 3.7rem minmax(0, 1fr) 4.5rem; }\n    .equip-auto-snapshot-note { align-items: flex-start; flex-direction: column; }\n    .equip-auto-choice-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .equip-auto-property-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .equip-auto-paper-card { grid-template-columns: 1fr; }\n    .equip-auto-paper-config { grid-template-columns: 1fr; }\n    .equip-auto-detail-grid { grid-template-columns: 1fr; grid-auto-rows: auto; }\n    .equip-auto-detail-card { height: auto; }\n    .equip-auto-slot-list { grid-template-columns: 1fr; }\n}\n\n@container ne-equipment (max-width: 1350px) {\n    .save-sidebar,\n    .changelog-sidebar {\n        position: static;\n        width: 100%;\n        margin-bottom: 1.25rem;\n        box-shadow: none;\n        backdrop-filter: none;\n    }\n\n    .changelog-sidebar {\n        height: 18rem;\n        max-height: 18rem;\n        overflow-y: auto;\n    }\n\n    .save-sidebar-status {\n        min-height: 0;\n    }\n}\n\n@container ne-equipment (max-width: 640px) {\n    .save-sidebar {\n        display: grid;\n        grid-template-columns: minmax(0, 1fr) auto;\n        gap: 0.45rem 0.75rem;\n        align-items: center;\n        padding: 0.85rem;\n    }\n\n    .save-sidebar-head,\n    .save-sidebar-status,\n    .save-sidebar-hint {\n        margin: 0;\n    }\n\n    .save-sidebar-head,\n    .save-sidebar-hint {\n        grid-column: 1 / -1;\n    }\n\n    .save-version-label {\n        grid-column: 1 / -1;\n        margin: 0;\n    }\n\n    .save-sidebar-import {\n        width: auto;\n        min-width: 7rem;\n    }\n\n    .save-sidebar-download {\n        grid-column: 1 / -1;\n        width: 100%;\n        margin-top: 0;\n    }\n\n    .changelog-sidebar {\n        padding: 0.85rem;\n    }\n\n    .changelog-entry ul {\n        font-size: 0.72rem;\n    }\n}\n\n.select-with-btn {\n    display: flex;\n    gap: 0.5rem;\n    align-items: center;\n}\n.select-with-btn select { flex: 1; }\n.btn-reset-role {\n    background: #222630;\n    color: var(--text-secondary);\n    border: 1px solid var(--border-color);\n    padding: 0.35rem 0.75rem;\n    font-size: 0.78rem;\n    border-radius: 4px;\n    cursor: pointer;\n    white-space: nowrap;\n    transition: all 0.2s;\n}\n.btn-reset-role:hover {\n    background: #2d3342;\n    color: var(--text-primary);\n    border-color: var(--border-accent);\n}\n\n.action-custom-row {\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    align-items: center;\n    gap: 0.8rem;\n    margin-top: 0.75rem;\n    padding-top: 0.75rem;\n    border-top: 1px dashed var(--border-color);\n}\n.custom-wash-group {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n    font-size: 0.82rem;\n    color: var(--text-secondary);\n}\n.custom-wash-group input[type=\"number\"] {\n    width: 70px;\n    background: #12141a;\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    padding: 0.3rem 0.5rem;\n    border-radius: 4px;\n    font-size: 0.85rem;\n    text-align: center;\n}\n.wash-analysis-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: flex-end;\n    gap: 0.55rem;\n    margin-left: auto;\n}\n.btn-wash-custom {\n    background: #202736;\n    color: #7eb0f0;\n    border: 1px solid #34425a;\n    padding: 0.35rem 0.8rem;\n    font-size: 0.8rem;\n    border-radius: 4px;\n    cursor: pointer;\n    transition: all 0.2s;\n}\n.btn-wash-custom:hover {\n    background: #2a3447;\n    color: #9cbff7;\n    border-color: #485c7d;\n}\n.btn-analyze-purple {\n    background: #2b2236;\n    color: #d094fc;\n    border: 1px solid #4a3461;\n    padding: 0.4rem 1rem;\n    font-size: 0.82rem;\n    font-weight: 500;\n    border-radius: 4px;\n    cursor: pointer;\n    transition: all 0.2s;\n}\n.btn-analyze-purple:hover {\n    background: #362945;\n    color: #e4c4fe;\n    border-color: #5d3f7d;\n}\n.btn-exchange-sequence {\n    background: #202736;\n    color: #8db8f1;\n    border: 1px solid #344d70;\n    padding: 0.4rem 1rem;\n    font-size: 0.82rem;\n    font-weight: 500;\n    border-radius: 4px;\n    cursor: pointer;\n    transition: all 0.2s;\n}\n.btn-exchange-sequence:hover {\n    background: #27344a;\n    color: #b5d3fb;\n    border-color: #4b6f9f;\n}\n\n@container ne-equipment (max-width: 760px) {\n    .wash-analysis-actions {\n        width: 100%;\n        margin-left: 0;\n        justify-content: stretch;\n    }\n    .wash-analysis-actions .btn {\n        flex: 1 1 12rem;\n    }\n}\n\n.next-conflict-panel {\n    margin-top: 0.9rem;\n    padding-top: 0.85rem;\n    border-top: 1px dashed var(--border-color);\n    display: flex;\n    flex-direction: column;\n    gap: 0.45rem;\n}\n.next-conflict-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.4rem 0.55rem;\n    font-size: 0.78rem;\n}\n.next-conflict-title {\n    font-weight: 600;\n    color: var(--text-primary);\n}\n.next-conflict-from {\n    color: var(--text-muted);\n    display: inline-flex;\n    align-items: center;\n    gap: 0.3rem;\n}\n.next-conflict-from input {\n    width: 4rem;\n    background: var(--bg-secondary);\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 6px;\n    padding: 0.2rem 0.35rem;\n    font-size: 0.78rem;\n}\n.next-conflict-result {\n    font-size: 0.8rem;\n    color: var(--text-secondary);\n    line-height: 1.55;\n    padding: 0.55rem 0.7rem;\n    background: var(--bg-secondary);\n    border-radius: 8px;\n    border: 1px solid var(--border-color);\n}\n.next-conflict-result .nc-steps {\n    margin-top: 0.3rem;\n    color: var(--text-muted);\n    font-size: 0.75rem;\n}\n.next-conflict-result .nc-actions {\n    margin-top: 0.45rem;\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.4rem;\n}\n.next-conflict-result .nc-actions .btn {\n    padding: 0.35rem 0.65rem;\n    font-size: 0.75rem;\n    border-radius: 6px;\n}\n\n.modal-overlay {\n    position: fixed;\n    inset: 0;\n    background: rgba(8, 10, 14, 0.62);\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    z-index: 1000;\n    padding: 1.25rem;\n}\n.modal-overlay[hidden] { display: none !important; }\n\n.modal-content {\n    background: var(--bg-secondary);\n    border: 1px solid var(--border-color);\n    border-radius: 12px;\n    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);\n    display: flex;\n    flex-direction: column;\n    max-height: min(88vh, 920px);\n    width: min(1120px, 96vw);\n    overflow: hidden;\n}\n.modal-large { max-width: 1000px; }\n.modal-split { max-width: none; }\n\n.exchange-sequence-modal {\n    width: min(980px, 96vw);\n}\n.exchange-sequence-body {\n    gap: 0.85rem;\n}\n.exchange-sequence-controls {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    align-items: end;\n    gap: 0.75rem;\n    padding: 0.9rem;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: var(--bg-card);\n}\n.exchange-sequence-controls label {\n    display: flex;\n    min-width: 0;\n    flex-direction: column;\n    gap: 0.35rem;\n    color: var(--text-secondary);\n    font-size: 0.76rem;\n}\n.exchange-sequence-controls select,\n.exchange-sequence-controls input {\n    width: 100%;\n    min-width: 0;\n    min-height: 2.45rem;\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    background: #12141a;\n    color: var(--text-primary);\n    padding: 0.42rem 0.55rem;\n    font-size: 0.82rem;\n}\n.exchange-sequence-controls button {\n    min-height: 2.45rem;\n}\n.exchange-sequence-mode {\n    padding: 0.7rem 0.85rem;\n    border: 1px solid #344d70;\n    border-radius: 7px;\n    background: rgba(38, 58, 86, 0.32);\n    color: var(--text-secondary);\n    font-size: 0.78rem;\n    line-height: 1.55;\n}\n.exchange-sequence-mode strong {\n    color: #9fc2f3;\n}\n.exchange-sequence-selection {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.75rem;\n}\n.exchange-sequence-selection > div {\n    min-width: 0;\n    padding: 0.75rem 0.85rem;\n    border: 1px solid var(--border-color);\n    border-radius: 7px;\n    background: rgba(18, 20, 26, 0.72);\n}\n.exchange-sequence-selection span,\n.exchange-sequence-selection strong {\n    display: block;\n}\n.exchange-sequence-selection span {\n    margin-bottom: 0.3rem;\n    color: var(--text-muted);\n    font-size: 0.7rem;\n}\n.exchange-sequence-selection strong {\n    overflow-wrap: anywhere;\n    color: var(--text-primary);\n    font-size: 0.84rem;\n}\n.exchange-sequence-selection code {\n    color: var(--blue-bright);\n    font-family: var(--font-mono);\n}\n.exchange-sequence-status {\n    min-height: 1.25rem;\n    color: var(--text-muted);\n    font-size: 0.78rem;\n}\n.exchange-sequence-status.is-error {\n    color: var(--red);\n}\n.exchange-sequence-results {\n    min-height: 12rem;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    background: rgba(12, 14, 18, 0.42);\n    overflow: hidden;\n}\n.exchange-sequence-result-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 0.5rem;\n    padding: 0.75rem 0.9rem;\n    border-bottom: 1px solid var(--border-color);\n    background: var(--bg-card);\n}\n.exchange-sequence-result-head h3 {\n    color: var(--text-primary);\n    font-size: 0.92rem;\n}\n.exchange-sequence-result-head span {\n    color: var(--text-muted);\n    font-size: 0.72rem;\n}\n.exchange-sequence-empty {\n    padding: 3.5rem 1rem;\n    color: var(--text-muted);\n    text-align: center;\n    font-size: 0.82rem;\n}\n.exchange-sequence-grid {\n    counter-reset: exchange-sequence-item;\n    display: grid;\n    grid-template-columns: repeat(5, minmax(0, 1fr));\n    gap: 0.55rem;\n    max-height: 360px;\n    margin: 0;\n    padding: 0.85rem;\n    overflow-y: auto;\n    list-style: none;\n}\n.exchange-sequence-grid li {\n    counter-increment: exchange-sequence-item;\n    display: flex;\n    min-width: 0;\n    align-items: center;\n    gap: 0.45rem;\n    padding: 0.55rem 0.6rem;\n    border: 1px solid #3f3155;\n    border-radius: 6px;\n    background: rgba(75, 46, 98, 0.3);\n    color: var(--purple-bright);\n    font-size: 0.78rem;\n}\n.exchange-sequence-grid li::before {\n    content: counter(exchange-sequence-item);\n    display: inline-flex;\n    flex: 0 0 1.35rem;\n    width: 1.35rem;\n    height: 1.35rem;\n    align-items: center;\n    justify-content: center;\n    border-radius: 50%;\n    background: rgba(155, 107, 201, 0.2);\n    color: var(--text-secondary);\n    font-size: 0.64rem;\n}\n.exchange-sequence-grid strong {\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n.exchange-sequence-footer {\n    justify-content: flex-start;\n}\n.exchange-sequence-footer .modal-tip {\n    max-width: none;\n}\n\n@container ne-equipment (max-width: 760px) {\n    .exchange-sequence-controls {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n    .exchange-sequence-selection {\n        grid-template-columns: 1fr;\n    }\n    .exchange-sequence-grid {\n        grid-template-columns: repeat(3, minmax(0, 1fr));\n    }\n}\n\n@container ne-equipment (max-width: 480px) {\n    .exchange-sequence-controls {\n        grid-template-columns: 1fr;\n    }\n    .exchange-sequence-grid {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n}\n\n.purple-split-body {\n    display: grid !important;\n    grid-template-columns: minmax(300px, 1fr) minmax(340px, 1fr);\n    gap: 0 !important;\n    overflow: hidden !important;\n    min-height: 0;\n    padding: 0 !important;\n    flex: 1;\n}\n.purple-pane {\n    min-height: 0;\n    display: flex;\n    flex-direction: column;\n    gap: 0.65rem;\n    overflow: hidden;\n    padding: 0.85rem 1rem;\n}\n.purple-pane-seq {\n    border-right: 1px solid var(--border-color);\n    background: rgba(12, 14, 18, 0.35);\n}\n.purple-pane-seq .purple-table-container {\n    flex: 1;\n    max-height: none;\n    min-height: 0;\n}\n.purple-pane-exchange .exchange-analysis-block {\n    flex: 1;\n    min-height: 0;\n    overflow: hidden;\n    display: flex;\n    flex-direction: column;\n    border: none;\n    background: transparent;\n    padding: 0;\n}\n.purple-pane-exchange .block-content {\n    flex: 1;\n    min-height: 0;\n    overflow: auto;\n}\n\n.purple-split-body,\n.purple-table-container,\n.purple-pane-exchange .block-content,\n.modal-body {\n    overscroll-behavior: contain;\n    scrollbar-width: thin;\n    scrollbar-color: var(--border-color) transparent;\n}\n.purple-table-container::-webkit-scrollbar,\n.purple-pane-exchange .block-content::-webkit-scrollbar,\n.route-pad-table-wrap::-webkit-scrollbar,\n.modal-body::-webkit-scrollbar {\n    width: 5px;\n    height: 5px;\n}\n.purple-table-container::-webkit-scrollbar-track,\n.purple-pane-exchange .block-content::-webkit-scrollbar-track,\n.route-pad-table-wrap::-webkit-scrollbar-track,\n.modal-body::-webkit-scrollbar-track {\n    background: transparent;\n}\n.purple-table-container::-webkit-scrollbar-thumb,\n.purple-pane-exchange .block-content::-webkit-scrollbar-thumb,\n.route-pad-table-wrap::-webkit-scrollbar-thumb,\n.modal-body::-webkit-scrollbar-thumb {\n    background: var(--border-color);\n    border-radius: 4px;\n}\n.purple-table-container::-webkit-scrollbar-thumb:hover,\n.purple-pane-exchange .block-content::-webkit-scrollbar-thumb:hover,\n.route-pad-table-wrap::-webkit-scrollbar-thumb:hover {\n    background: var(--border-accent);\n}\n\n.purple-table tr.row-highlight {\n    background: rgba(155, 107, 201, 0.16) !important;\n}\n.purple-table tr.row-highlight-conflict td:nth-child(5) {\n    color: var(--red);\n    font-weight: 600;\n}\n\n@container ne-equipment (max-width: 900px) {\n    .purple-split-body {\n        grid-template-columns: 1fr !important;\n        overflow-y: auto !important;\n    }\n    .purple-pane-seq {\n        border-right: none;\n        border-bottom: 1px solid var(--border-color);\n    }\n    .purple-pane-seq .purple-table-container {\n        max-height: 260px;\n    }\n}\n\n.modal-header {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    padding: 0.85rem 1.15rem;\n    border-bottom: 1px solid var(--border-color);\n    background: var(--bg-card);\n    border-radius: 12px 12px 0 0;\n    flex-shrink: 0;\n}\n.modal-header h2 {\n    font-size: 1.1rem;\n    color: var(--text-primary);\n    font-family: var(--font-serif);\n}\n.modal-close-btn {\n    background: none;\n    border: none;\n    color: var(--text-muted);\n    font-size: 1.5rem;\n    cursor: pointer;\n    padding: 0 0.4rem;\n}\n.modal-close-btn:hover { color: var(--red); }\n\n.modal-body {\n    padding: 1rem 1.25rem;\n    overflow-y: auto;\n    flex: 1;\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n}\n\n.modal-toolbar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 1rem;\n    background: var(--bg-card);\n    padding: 0.75rem 1rem;\n    border-radius: 6px;\n    font-size: 0.8rem;\n    border: 1px solid var(--border-color);\n}\n.search-box input {\n    background: #12141a;\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    padding: 0.35rem 0.75rem;\n    border-radius: 4px;\n    font-size: 0.8rem;\n    width: 260px;\n}\n.filter-box {\n    display: flex;\n    gap: 1rem;\n    color: var(--text-secondary);\n}\n.filter-box label {\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n    gap: 0.3rem;\n}\n.stats-summary {\n    margin-left: auto;\n    color: var(--text-muted);\n}\n\n.purple-table-container {\n    overflow: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 8px;\n    max-height: 480px;\n}\n.purple-table {\n    width: 100%;\n    border-collapse: collapse;\n    font-size: 0.8rem;\n    text-align: left;\n}\n.purple-table th, .purple-table td {\n    padding: 0.6rem 0.8rem;\n    border-bottom: 1px solid var(--border-color);\n}\n.purple-table th {\n    background: #1c1f28;\n    color: var(--text-secondary);\n    font-weight: 600;\n    position: sticky;\n    top: 0;\n    z-index: 2;\n}\n.purple-table tbody tr:hover {\n    background: var(--bg-card-hover);\n}\n.purple-table td.loading-td {\n    text-align: center;\n    padding: 2rem;\n    color: var(--text-muted);\n}\n\n.tag-pity {\n    color: var(--purple-bright);\n    font-weight: 700;\n    background: rgba(155, 107, 201, 0.15);\n    padding: 0.1rem 0.4rem;\n    border-radius: 3px;\n    font-size: 0.75rem;\n}\n.conflict-cell {\n    color: var(--red);\n    font-weight: 500;\n}\n.conflict-wash-no {\n    color: var(--text-muted);\n    font-size: 0.75rem;\n    margin-left: 0.2rem;\n}\n.exchange-analysis-block {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    padding: 1rem;\n    display: flex;\n    flex-direction: column;\n    gap: 0.75rem;\n}\n.exchange-analysis-block .block-header {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    border-bottom: 1px solid var(--border-color);\n    padding-bottom: 0.5rem;\n}\n.exchange-analysis-block .block-header h3 {\n    font-size: 0.95rem;\n    color: var(--text-primary);\n    font-weight: 600;\n}\n.exchange-analysis-block .block-tip {\n    font-size: 0.75rem;\n    color: var(--text-muted);\n}\n.exchange-analysis-block .block-empty {\n    text-align: center;\n    padding: 1.5rem;\n    color: var(--text-muted);\n    font-size: 0.82rem;\n}\n\n.selected-exchange-card {\n    display: flex;\n    flex-direction: column;\n    gap: 0.75rem;\n    background: #14171f;\n    border: 1px solid #2b3345;\n    border-radius: 6px;\n    padding: 0.85rem;\n}\n.selected-exchange-card.fixed-node {\n    border-color: #1e3a5f;\n    background: #0f1624;\n}\n.selected-exchange-card .card-header {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 0.5rem;\n    padding-bottom: 0.5rem;\n    border-bottom: 1px dashed var(--border-color);\n}\n.selected-exchange-card .card-title {\n    font-size: 0.88rem;\n    color: var(--text-primary);\n}\n.selected-exchange-card .card-conflict {\n    font-size: 0.78rem;\n    color: var(--red);\n}\n.selected-exchange-card .card-last-slot {\n    font-size: 0.75rem;\n    color: var(--text-muted);\n}\n.btn-select-exchange {\n    background: #202736;\n    color: #7eb0f0;\n    border: 1px solid #34425a;\n    padding: 0.25rem 0.6rem;\n    font-size: 0.78rem;\n    border-radius: 4px;\n    cursor: pointer;\n    transition: all 0.2s;\n}\n.btn-select-exchange:hover {\n    background: #2a354a;\n    color: #9cbff7;\n}\n.btn-select-exchange.active {\n    background: #2b2236;\n    color: #d094fc;\n    border-color: #4a3461;\n}\n\n.exchange-stepper {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n    font-size: 0.82rem;\n    color: var(--text-secondary);\n}\n.exchange-stepper .step-btn {\n    background: #1f2430;\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    width: 24px;\n    height: 24px;\n    border-radius: 3px;\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    font-weight: bold;\n}\n.exchange-stepper .step-btn:hover {\n    background: #2a3142;\n}\n.exchange-stepper .step-val {\n    font-weight: bold;\n    color: var(--purple-bright);\n    min-width: 20px;\n    text-align: center;\n}\n\n.multi-exchange-grid {\n    display: grid;\n    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));\n    gap: 0.5rem;\n    margin-top: 0.5rem;\n}\n.multi-exchange-item {\n    background: #1a1e28;\n    border: 1px solid var(--border-color);\n    border-radius: 4px;\n    padding: 0.4rem 0.6rem;\n    font-size: 0.78rem;\n    color: var(--text-secondary);\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n}\n.multi-exchange-item.current-step {\n    border-color: var(--purple-bright);\n    background: rgba(155, 107, 201, 0.15);\n}\n.multi-exchange-item .seq-num {\n    color: var(--text-muted);\n    font-size: 0.72rem;\n}\n\n.route-joint-panel {\n    display: flex;\n    flex-direction: column;\n    gap: 0.75rem;\n}\n.route-nodes-summary {\n    display: flex;\n    flex-direction: column;\n    gap: 0.55rem;\n}\n.route-pad-stepper {\n    flex-wrap: wrap;\n}\n.route-pad-stepper .pad-jump {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.35rem;\n    margin-left: 0.35rem;\n}\n.route-pad-stepper .pad-jump input {\n    width: 4.2rem;\n    background: #1a1e28;\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 3px;\n    padding: 0.15rem 0.35rem;\n    font-size: 0.8rem;\n}\n.reconflict-tag {\n    color: var(--red);\n    font-size: 0.7rem;\n    margin-left: 0.15rem;\n}\n.shenmai-forks {\n    display: flex;\n    flex-direction: column;\n    gap: 0.2rem;\n}\n.shenmai-fork {\n    line-height: 1.35;\n    white-space: normal;\n}\n.shenmai-fork-note {\n    margin-top: 0.15rem;\n    font-size: 0.68rem;\n    line-height: 1.3;\n}\n.shenmai-roll-hint {\n    display: inline-block;\n    margin-left: 0.25rem;\n    color: var(--text-muted);\n    font-size: 0.65rem;\n    opacity: 0.9;\n}\n.chain-stop-alts {\n    margin-top: 0.35rem;\n    font-size: 0.72rem;\n    line-height: 1.4;\n}\n.chain-stop-alts > summary {\n    cursor: pointer;\n    color: var(--text-secondary);\n    user-select: none;\n}\n.chain-stop-alts > summary:hover {\n    color: var(--text-primary);\n}\n.chain-stop-body {\n    margin-top: 0.3rem;\n    padding: 0.35rem 0.45rem;\n    border-left: 2px solid var(--border-color);\n    display: flex;\n    flex-direction: column;\n    gap: 0.3rem;\n}\n.chain-stop-row {\n    white-space: normal;\n}\n.chain-follow-item {\n    white-space: normal;\n}\n.route-pad-table-wrap {\n    max-height: 360px;\n    overflow: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 4px;\n}\n.route-pad-table {\n    width: 100%;\n    border-collapse: collapse;\n    font-size: 0.78rem;\n}\n.route-pad-table th,\n.route-pad-table td {\n    padding: 0.4rem 0.55rem;\n    border-bottom: 1px solid var(--border-color);\n    text-align: left;\n    vertical-align: top;\n}\n.route-pad-table thead th {\n    position: sticky;\n    top: 0;\n    background: #151922;\n    color: var(--text-secondary);\n    z-index: 1;\n    font-weight: 600;\n}\n.route-pad-table .th-fixed {\n    color: var(--text-muted);\n    font-weight: 400;\n    font-size: 0.7rem;\n}\n.route-pad-row {\n    cursor: pointer;\n}\n.route-pad-row:hover {\n    background: rgba(126, 176, 240, 0.06);\n}\n.route-pad-row.current-step {\n    background: rgba(155, 107, 201, 0.15);\n}\n.route-pad-row.current-step td {\n    border-color: rgba(155, 107, 201, 0.35);\n}\n\n.modal-footer {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    padding: 0.7rem 1.15rem;\n    border-top: 1px solid var(--border-color);\n    background: var(--bg-card);\n    border-radius: 0 0 12px 12px;\n    flex-shrink: 0;\n    gap: 0.75rem;\n}\n.modal-tip {\n    font-size: 0.75rem;\n    color: var(--text-muted);\n}\n\n\n.dlc-row {\n    padding-top: 10px;\n    margin-bottom: 2px;\n}\n.dlc-row .config-group > .dlc-label {\n    display: inline-flex;\n    align-items: center;\n    gap: 8px;\n    font-size: 1.05rem;\n    font-weight: 500;\n    color: var(--text-primary, #222);\n    cursor: pointer;\n    line-height: 1.4;\n    margin: 0 0 4px 0;\n}\n.dlc-row .dlc-check {\n    width: 18px;\n    height: 18px;\n    accent-color: var(--ok-color, #2e8b57);\n    cursor: pointer;\n    flex-shrink: 0;\n}\n.dlc-row .dlc-hint {\n    display: block;\n    font-size: 0.9rem;\n    color: var(--text-muted, #777);\n    margin-top: 4px;\n    padding-left: 26px;\n}\n\n.equip-app,\n.equip-app * {\n    scrollbar-width: thin;\n    scrollbar-color: #3a4150 transparent;\n}\n.equip-app *::-webkit-scrollbar {\n    width: 6px;\n    height: 6px;\n}\n.equip-app *::-webkit-scrollbar-track {\n    background: transparent;\n}\n.equip-app *::-webkit-scrollbar-thumb {\n    background: #3a4150;\n    border-radius: 3px;\n}\n.equip-app *::-webkit-scrollbar-thumb:hover {\n    background: #525b6e;\n}\n\n.pager-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.55rem 0.75rem;\n    margin-top: 0.65rem;\n    padding: 0.45rem 0;\n    font-size: 0.82rem;\n    color: var(--text-muted);\n}\n.pager-bar[hidden] {\n    display: none !important;\n}\n.pager-bar .pager-size {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.35rem;\n    margin-left: auto;\n}\n.pager-bar select {\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 4px;\n    padding: 0.25rem 0.4rem;\n    font-family: var(--font-sans);\n}\n.path-pager {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n    margin-top: 0.4rem;\n    font-size: 0.75rem;\n    color: var(--text-muted);\n}\n\n.sim-nav {\n    margin-top: 0.75rem;\n    font-size: 0.9rem;\n    color: var(--text-muted);\n}\n\n.sim-nav a {\n    color: var(--text-secondary);\n    text-decoration: none;\n    transition: color 0.15s;\n}\n\n.sim-nav a:hover,\n.sim-nav a.active {\n    color: var(--purple-bright);\n}\n\n.nav-sep {\n    margin: 0 0.4rem;\n    color: var(--border-color);\n}\n\n.equip-app .config-panel input[type=\"number\"],\n.equip-app .config-panel input[type=\"search\"],\n.equip-app .config-panel input[type=\"text\"] {\n    width: 100%;\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 4px;\n    padding: 0.45rem 0.6rem;\n    font-family: var(--font-sans);\n}\n\n.equip-app .config-panel input[type=\"number\"]:focus,\n.equip-app .config-panel input[type=\"search\"]:focus,\n.equip-app .config-panel input[type=\"text\"]:focus {\n    outline: none;\n    border-color: var(--border-accent);\n}\n\n.equip-app .config-panel input[type=\"search\"] {\n    margin-bottom: 0.4rem;\n}\n\n.equip-app input[type=\"text\"]::placeholder,\n.equip-app input[type=\"search\"]::placeholder {\n    color: var(--text-muted);\n    opacity: 1;\n}\n\n.check-row {\n    display: flex;\n    align-items: center;\n    gap: 0.45rem;\n    margin-top: 0.65rem;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n    cursor: pointer;\n    user-select: none;\n}\n\n.check-row input {\n    width: auto;\n    accent-color: var(--purple-bright);\n}\n\n.equip-filter-row {\n    margin-top: 0.55rem;\n}\n\n.crafted-bag-list {\n    display: flex;\n    flex-direction: column;\n    gap: 0.45rem;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n}\n\n.crafted-bag-list.empty {\n    color: var(--text-muted);\n    font-style: italic;\n}\n\n.crafted-bag-row {\n    display: grid;\n    grid-template-columns: minmax(0, 1.4fr) minmax(7rem, 0.9fr) auto;\n    gap: 0.45rem 0.6rem;\n    align-items: center;\n    padding: 0.45rem 0.55rem;\n    border: 1px solid var(--border-color);\n    border-radius: 4px;\n    background: var(--bg-primary);\n}\n\n.crafted-bag-row .bag-meta {\n    min-width: 0;\n    line-height: 1.35;\n    word-break: break-all;\n}\n\n.crafted-bag-row input[type=\"text\"],\n.preview-table .mark-input {\n    width: 100%;\n    margin: 0;\n    padding: 0.28rem 0.45rem;\n    font-size: 0.82rem;\n    font-family: var(--font-sans);\n    color: var(--text-primary);\n    background: var(--bg-secondary);\n    border: 1px solid var(--border-color);\n    border-radius: 4px;\n    box-sizing: border-box;\n    transition: border-color 0.15s, background 0.15s;\n}\n\n.crafted-bag-row input[type=\"text\"]:hover,\n.preview-table .mark-input:hover {\n    border-color: var(--border-accent);\n}\n\n.crafted-bag-row input[type=\"text\"]:focus,\n.preview-table .mark-input:focus {\n    outline: none;\n    border-color: var(--purple-bright, #9b6bc9);\n    background: var(--bg-card);\n}\n\n.crafted-bag-row .bag-actions {\n    display: flex;\n    gap: 0.35rem;\n    flex-wrap: wrap;\n}\n\n.preview-table .mark-input {\n    width: 6.5rem;\n    max-width: 100%;\n    padding: 0.2rem 0.35rem;\n    font-size: 0.78rem;\n}\n\n.preview-table .btn-row-action {\n    padding: 0.2rem 0.45rem;\n    font-size: 0.75rem;\n    white-space: nowrap;\n}\n\n@container ne-equipment (max-width: 720px) {\n    .crafted-bag-row {\n        grid-template-columns: 1fr;\n    }\n}\n\n.cost-hint,\n.lucky-hint {\n    margin-top: 0.75rem;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n    line-height: 1.5;\n}\n\n.lucky-hint.pity {\n    color: var(--purple-bright);\n}\n\n.action-panel {\n    margin: 1rem 0;\n}\n\n.action-buttons {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.5rem;\n}\n\n.table-wrap {\n    overflow-x: auto;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-card);\n}\n\n.preview-table {\n    width: 100%;\n    border-collapse: collapse;\n    font-size: 0.82rem;\n}\n\n.preview-table th,\n.preview-table td {\n    padding: 0.55rem 0.6rem;\n    border-bottom: 1px solid var(--border-color);\n    text-align: left;\n    vertical-align: top;\n}\n\n.preview-table th {\n    color: var(--text-muted);\n    font-weight: 500;\n    background: var(--bg-secondary);\n    white-space: nowrap;\n}\n\n.preview-table .empty-row {\n    text-align: center;\n    color: var(--text-muted);\n    padding: 1.5rem;\n}\n\n.color-1 { color: var(--white); }\n.color-2 { color: var(--green-bright); }\n.color-3 { color: var(--blue-bright); }\n.color-4 { color: var(--purple-bright); }\n.color-5 { color: #e8b86d; }\n.color-6 { color: var(--red); }\n\n.prop-line {\n    display: block;\n    line-height: 1.35;\n}\n\n.special-attach-value {\n    color: var(--red);\n    font-weight: 600;\n}\n\n.special-attach-best {\n    background: rgba(232, 184, 109, 0.08);\n}\n\n.seed-tag {\n    font-size: 0.75rem;\n    color: var(--text-muted);\n}\n\n.seed-tag.lucky {\n    color: var(--purple-bright);\n}\n\n.make-log {\n    min-height: 3rem;\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    padding: 0.75rem;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n    white-space: pre-wrap;\n    max-height: 280px;\n    overflow-y: auto;\n}\n\n.panel-header {\n    display: flex;\n    align-items: baseline;\n    justify-content: space-between;\n    margin-bottom: 0.6rem;\n}\n\n.panel-header h2 {\n    font-family: var(--font-serif);\n    font-size: 1.1rem;\n    font-weight: 600;\n    letter-spacing: 0.08em;\n}\n\n.meta-text {\n    font-size: 0.8rem;\n    color: var(--text-muted);\n}\n\n.app-footer {\n    margin-top: 2rem;\n    text-align: center;\n    font-size: 0.78rem;\n    color: var(--text-muted);\n}\n\n.app-footer a {\n    color: var(--purple-bright);\n}\n\n.app-footer code {\n    font-size: 0.75rem;\n    color: var(--text-secondary);\n}\n\n.history-panel {\n    margin-top: 1.25rem;\n}\n\n.make-advance-notice {\n    margin-bottom: 0.75rem;\n    padding: 0.75rem 0.85rem;\n    border: 1px solid var(--border-accent);\n    border-left: 3px solid var(--blue-bright);\n    border-radius: 6px;\n    background: rgba(88, 166, 255, 0.08);\n    color: var(--text-secondary);\n    font-size: 0.84rem;\n    line-height: 1.5;\n}\n\n.make-advance-notice[hidden] {\n    display: none !important;\n}\n\n.make-advance-notice-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    justify-content: space-between;\n    gap: 0.35rem 0.75rem;\n    margin-bottom: 0.5rem;\n}\n\n.make-advance-notice-title {\n    color: var(--text-primary);\n    font-weight: 600;\n}\n\n.make-advance-notice-sequence {\n    color: var(--blue-bright);\n    font-weight: 600;\n}\n\n.make-advance-notice-details {\n    display: grid;\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 0.4rem;\n}\n\n.make-advance-notice-detail {\n    min-width: 0;\n    padding: 0.4rem 0.5rem;\n    border-radius: 4px;\n    background: var(--bg-primary);\n    word-break: break-word;\n}\n\n.make-advance-notice-detail strong {\n    display: block;\n    margin-bottom: 0.12rem;\n    color: var(--text-muted);\n    font-size: 0.72rem;\n    font-weight: 500;\n}\n\n.manual-panel {\n    margin-top: 1rem;\n    padding: 0.9rem 1rem;\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    background: var(--bg-card);\n}\n\n.cost-total {\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n    margin-bottom: 0.65rem;\n    line-height: 1.5;\n}\n\n.manual-result {\n    font-size: 0.9rem;\n    line-height: 1.55;\n    color: var(--text-primary);\n    padding: 0.75rem 0.85rem;\n    border-radius: 4px;\n    background: var(--bg-primary);\n    border: 1px dashed var(--border-color);\n    min-height: 4.5rem;\n}\n\n.manual-result.empty {\n    color: var(--text-muted);\n}\n\n.manual-result .swap-line {\n    margin: 0.35rem 0;\n}\n\n.manual-result .up {\n    color: var(--green-bright);\n}\n\n.manual-result .warn {\n    color: #c45c26;\n    font-size: 0.82rem;\n    margin-top: 0.5rem;\n}\n\n.advice-grid {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    gap: 0.75rem;\n    margin-top: 0.85rem;\n}\n\n.advice-grid:empty {\n    display: none;\n}\n\n@container ne-equipment (max-width: 900px) {\n    .advice-grid {\n        grid-template-columns: 1fr;\n    }\n\n    .make-advance-notice-details {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n}\n\n@container ne-equipment (max-width: 520px) {\n    .make-advance-notice-details {\n        grid-template-columns: 1fr;\n    }\n}\n\n.advice-card {\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    padding: 0.85rem 0.95rem;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n}\n\n.advice-card.fail {\n    opacity: 0.85;\n}\n\n.advice-card-head {\n    display: flex;\n    align-items: baseline;\n    justify-content: space-between;\n    gap: 0.5rem;\n    margin-bottom: 0.65rem;\n}\n\n.advice-card-head h3 {\n    margin: 0;\n    font-family: var(--font-serif);\n    font-size: 1rem;\n    font-weight: 600;\n    color: var(--text-primary);\n    letter-spacing: 0.06em;\n}\n\n.advice-card-head .tag {\n    font-size: 0.75rem;\n    color: var(--purple-bright);\n}\n\n.advice-metrics {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 0.45rem;\n    margin-bottom: 0.7rem;\n}\n\n.advice-metric {\n    background: var(--bg-primary);\n    border-radius: 4px;\n    padding: 0.45rem 0.5rem;\n    text-align: center;\n}\n\n.advice-metric .v {\n    display: block;\n    font-size: 1.05rem;\n    font-weight: 600;\n    color: var(--text-primary);\n    line-height: 1.2;\n}\n\n.advice-metric .k {\n    font-size: 0.72rem;\n    color: var(--text-muted);\n}\n\n.advice-costs {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.35rem;\n    margin-bottom: 0.65rem;\n}\n\n.cost-chip {\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    border-radius: 999px;\n    padding: 0.15rem 0.55rem;\n    font-size: 0.78rem;\n    color: var(--text-secondary);\n}\n\n.advice-path-label {\n    font-size: 0.75rem;\n    color: var(--text-muted);\n    margin-bottom: 0.35rem;\n}\n\n.advice-path {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.35rem;\n}\n\n.path-chip {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.25rem;\n    background: var(--bg-primary);\n    border-radius: 4px;\n    padding: 0.2rem 0.45rem;\n    font-size: 0.78rem;\n    white-space: nowrap;\n}\n\n.path-chip .lv {\n    color: var(--text-muted);\n}\n\n.path-chip .idx {\n    color: var(--text-secondary);\n}\n\n.advice-note {\n    grid-column: 1 / -1;\n    font-size: 0.78rem;\n    color: var(--text-muted);\n    line-height: 1.45;\n}\n\n.filter-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.75rem 1rem;\n    margin-bottom: 0.65rem;\n    padding: 0.55rem 0.7rem;\n    background: var(--bg-card);\n    border: 1px solid var(--border-color);\n    border-radius: 6px;\n    font-size: 0.85rem;\n    color: var(--text-secondary);\n}\n\n.filter-bar label {\n    display: flex;\n    align-items: center;\n    gap: 0.4rem;\n}\n\n.filter-bar select {\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    color: var(--text-primary);\n    border-radius: 4px;\n    padding: 0.3rem 0.45rem;\n    font-family: var(--font-sans);\n}\n\n.filter-bar[hidden] {\n    display: none !important;\n}\n\n.preview-table tr.row-filtered-out {\n    display: none;\n}\n\n.advice-yes {\n    color: var(--green-bright);\n    font-weight: 500;\n}\n\n.advice-no {\n    color: var(--text-muted);\n}\n\n.grade-1 { color: var(--text-secondary); }\n.grade-2 { color: var(--green-bright); }\n.grade-3 { color: var(--blue-bright); }\n.grade-4 { color: var(--purple-bright); font-weight: 600; }\n\n.preview-table tr.row-keep {\n    background: rgba(120, 90, 200, 0.12);\n}\n\n.preview-table tr.row-keep td:first-child {\n    box-shadow: inset 3px 0 0 var(--purple-bright);\n}\n\n.tab-bar {\n    display: grid;\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 0.4rem;\n    margin-top: 0.9rem;\n}\n\n.tab-btn {\n    width: 100%;\n    background: var(--bg-primary);\n    border: 1px solid var(--border-color);\n    color: var(--text-secondary);\n    border-radius: 4px;\n    padding: 0.5rem 0.6rem;\n    font-family: var(--font-sans);\n    cursor: pointer;\n    transition: background 0.15s, color 0.15s, border-color 0.15s;\n}\n\n.tab-btn:hover {\n    background: var(--bg-card-hover);\n    color: var(--text-primary);\n}\n\n.tab-btn.active {\n    background: #2b2236;\n    border-color: #4a3461;\n    color: #d094fc;\n}\n\n.tab-panel[hidden] {\n    display: none !important;\n}\n\n.jianwang-panel {\n    border-color: rgba(208, 148, 252, 0.26);\n    background:\n        radial-gradient(circle at 100% 0, rgba(120, 72, 164, 0.12), transparent 42%),\n        var(--bg-card);\n}\n\n.jianwang-panel [hidden] {\n    display: none !important;\n}\n\n#btnJianwangApply:disabled {\n    cursor: not-allowed;\n    opacity: 0.45;\n}\n\n.jianwang-rule-grid {\n    display: grid;\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    gap: 0.65rem;\n    margin-top: 0.9rem;\n}\n\n.jianwang-rule-grid > div {\n    display: grid;\n    gap: 0.25rem;\n    min-height: 5.25rem;\n    padding: 0.75rem 0.85rem;\n    border: 1px solid var(--border-color);\n    border-radius: 5px;\n    background: rgba(8, 9, 13, 0.5);\n}\n\n.jianwang-rule-grid strong {\n    color: #d094fc;\n    font-family: var(--font-sans);\n    font-size: 0.88rem;\n}\n\n.jianwang-rule-grid span {\n    color: var(--text-secondary);\n    font-size: 0.82rem;\n    line-height: 1.65;\n}\n\n.preview-table tr.jianwang-best {\n    background: rgba(120, 90, 200, 0.12);\n}\n\n.preview-table tr.jianwang-best td:first-child {\n    box-shadow: inset 3px 0 0 #d094fc;\n}\n\n.preview-table.jianwang-state-table {\n    min-width: 600px;\n    table-layout: fixed;\n}\n\n.jianwang-state-table th:first-child,\n.jianwang-state-table td:first-child {\n    width: 2.4rem;\n    text-align: center;\n}\n\n.jianwang-state-table th:nth-child(2) {\n    width: 27%;\n}\n\n.jianwang-state-table th:nth-child(3) {\n    width: 34%;\n}\n\n.jianwang-state-table td {\n    line-height: 1.45;\n}\n\n.jianwang-result-cell strong,\n.jianwang-keep,\n.jianwang-seed {\n    display: block;\n}\n\n.jianwang-result-cell strong {\n    color: var(--text-primary);\n    font-weight: 600;\n}\n\n.jianwang-seed {\n    margin-top: 0.28rem;\n    color: var(--text-muted);\n    font-family: var(--font-mono);\n    font-size: 0.72rem;\n    overflow-wrap: anywhere;\n}\n\n.jianwang-keep {\n    margin-bottom: 0.38rem;\n    color: var(--text-primary);\n    font-weight: 500;\n}\n\n.jianwang-token-list {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.28rem 0.35rem;\n}\n\n.jianwang-prop-token,\n.jianwang-cost-token {\n    display: inline-flex;\n    align-items: center;\n    min-height: 1.55rem;\n    padding: 0.12rem 0.38rem;\n    border-radius: 4px;\n    white-space: nowrap;\n}\n\n.jianwang-prop-token {\n    border: 1px solid rgba(208, 148, 252, 0.22);\n    background: rgba(120, 72, 164, 0.1);\n    color: #d8b4fe;\n}\n\n.jianwang-cost-token {\n    background: rgba(255, 255, 255, 0.035);\n    color: var(--text-secondary);\n}\n\n@container ne-equipment (max-width: 720px) {\n    .jianwang-rule-grid {\n        grid-template-columns: 1fr;\n    }\n\n    #panelJianwang .action-buttons .btn {\n        flex: 1 1 12rem;\n    }\n}\n\n.grade-1 { color: var(--text-secondary); }\n.grade-2 { color: var(--green-bright); }\n.grade-3 { color: var(--blue-bright); }\n.grade-4 { color: var(--purple-bright); }\n\n\n\n.ne-document,.ne-document{\n  margin:0!important;\n  min-height:100%!important;\n  background:#f4f6f8!important;\n  color:#20242a!important;\n  font-family:Arial,\"Malgun Gothic\",sans-serif!important;\n}\n.ne-document{padding:0!important}\n.app-container,.equip-app{\n  max-width:1500px!important;\n  margin:0 auto!important;\n  padding:12px 14px 24px!important;\n  background:transparent!important;\n  color:#20242a!important;\n}\n.app-header{\n  background:#fff!important;\n  border:1px solid #d4d9df!important;\n  border-radius:12px!important;\n  box-shadow:none!important;\n  margin:0 0 12px!important;\n  padding:14px!important;\n}\n.app-header h1,.app-header .title,.app-title{\n  color:#20242a!important;\n}\n.subtitle,.hint,.muted,.save-tip,.help-text{\n  color:#69717b!important;\n}\n.archive-summary,.config-panel,.tab-panel,.history-panel,.panel,.card{\n  background:#fff!important;\n  color:#20242a!important;\n  border:1px solid #d4d9df!important;\n  border-radius:12px!important;\n  box-shadow:none!important;\n}\n.archive-summary,.config-panel,.tab-panel,.history-panel{\n  margin:12px 0!important;\n  padding:14px!important;\n}\n.tabs,.tab-buttons,.tab-nav,.equip-tabs{\n  display:flex!important;\n  gap:5px!important;\n  flex-wrap:wrap!important;\n}\nbutton,.btn,select,input,textarea{\n  font:inherit!important;\n  border:1px solid #bfc6ce!important;\n  border-radius:7px!important;\n  background:#fff!important;\n  color:#20242a!important;\n  box-shadow:none!important;\n}\nbutton,.btn{cursor:pointer!important}\nbutton:hover,.btn:hover{background:#f3f5f7!important}\nbutton.active,.tab-btn.active,.btn-primary,.primary{\n  background:#e8eef7!important;\n  border-color:#8fa9c7!important;\n  color:#20242a!important;\n  font-weight:700!important;\n}\n.btn-primary,.primary{\n  background:#355f9a!important;\n  color:#fff!important;\n  border-color:#355f9a!important;\n}\ntable{\n  border-collapse:collapse!important;\n  white-space:nowrap!important;\n  width:max-content!important;\n  min-width:100%!important;\n  font-size:12px!important;\n  background:#fff!important;\n  color:#20242a!important;\n}\nth,td{\n  border:1px solid #ccd1d7!important;\n  padding:5px 7px!important;\n  color:#20242a!important;\n  background:#fff!important;\n}\nth{\n  position:sticky!important;\n  top:0!important;\n  background:#eef1f4!important;\n  z-index:2!important;\n}\n.table-wrap,.result-table-wrap,.scroll,.history-table-wrap{\n  overflow:auto!important;\n  border:1px solid #ccd1d7!important;\n  border-radius:8px!important;\n  max-height:70vh!important;\n  background:#fff!important;\n}\n.color-1,.quality-1{background:#fff!important}\n.color-2,.quality-2{background:#dff2df!important}\n.color-3,.quality-3{background:#dceaff!important}\n.color-4,.quality-4{background:#eadcff!important}\n.badge,.tag,.pill{\n  display:inline-block!important;\n  padding:2px 7px!important;\n  border:1px solid #aeb5bd!important;\n  border-radius:999px!important;\n  background:#fff!important;\n}\n.good,.success{\n  background:#e4f5e7!important;\n  border-color:#9ac9a0!important;\n}\n.warn,.warning{\n  background:#fff1bd!important;\n  border-color:#dfc166!important;\n}\n.bad,.error,.danger{\n  background:#ffe2df!important;\n  border-color:#d89a93!important;\n}\n.app-footer{display:none!important}\n.sim-nav{\n  background:transparent!important;\n  border:0!important;\n  padding:0 0 8px!important;\n  color:#69717b!important;\n}\n.archive-actions{gap:8px!important;display:flex!important;flex-wrap:wrap!important}\n.config-row{gap:10px!important}\n.config-group label{color:#4f5964!important}\n@container ne-equipment (max-width:900px){\n  .app-container,.equip-app{padding:8px!important}\n  .config-row{display:flex!important;flex-direction:column!important}\n}\n\n\n.ne-document{\n  --bg:#f4f6f8!important;\n  --panel:#ffffff!important;\n  --panel2:#ffffff!important;\n  --line:#d4d9df!important;\n  --text:#20242a!important;\n  --muted:#69717b!important;\n  --accent:#355f9a!important;\n}\n.ne-document,.ne-document{background:#f4f6f8!important;color:#20242a!important}\n.ne-document,.app-container,.equip-app,.main,.content,.page,.workspace{\n  background:#f4f6f8!important;color:#20242a!important;\n}\n.app-container,.equip-app{max-width:none!important;margin:0!important;padding:0!important}\n.panel,.card,.tab-panel,.config-panel,.archive-summary,.history-panel,\n.section,.box,.result-panel,.make-panel,.jianwang-panel,.drop-panel{\n  background:#fff!important;color:#20242a!important;\n  border:1px solid #d4d9df!important;border-radius:10px!important;\n  box-shadow:none!important;\n}\n.tabs,.tab-buttons,.tab-nav,.equip-tabs{background:transparent!important}\nbutton,.btn,select,input,textarea{\n  background:#fff!important;color:#20242a!important;\n  border:1px solid #bfc6ce!important;box-shadow:none!important\n}\nbutton.active,.tab-btn.active,.btn-primary,.primary{\n  background:#355f9a!important;color:#fff!important;border-color:#355f9a!important\n}\ntable,thead,tbody,tr,th,td{\n  background:#fff!important;color:#20242a!important\n}\nth{background:#eef1f4!important}\n.table-wrap,.result-table-wrap,.scroll,.history-table-wrap{\n  background:#fff!important;border-color:#d4d9df!important\n}\n[class*=\"dark\"],[class*=\"black\"],[class*=\"night\"]{\n  background:#fff!important;color:#20242a!important\n}\npre,code{background:#f7f8fa!important;color:#20242a!important}\n\n\n.enhance-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}\n.enhance-side{background:#fff;border:1px solid #d4d9df;border-radius:10px;padding:10px}\n.enhance-side .config-panel,.enhance-side .action-panel,.enhance-side .manual-panel{\n  border:0!important;padding:8px!important;margin:0 0 8px!important\n}\n.enhance-side-title{font-size:15px;font-weight:700;margin:0 0 8px;padding-bottom:7px;border-bottom:1px solid #d4d9df}\n.enhance-grid .equip-filter-row{display:none!important}\n.enhance-equip-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:8px;margin-top:10px}\n.enh-card{border:1px solid #ccd1d7;border-radius:8px;background:#f8f9fb;padding:10px;line-height:1.65;font-size:12px}\n.enh-card-title{font-size:14px;font-weight:700;margin-bottom:5px}\n.enh-prop{display:inline-block;margin:2px 4px 2px 0;padding:2px 6px;border:1px solid #cbd2da;border-radius:999px;background:#fff}\n.enh-next{margin-top:5px;padding-top:5px;border-top:1px dashed #c8ced5}\n.enh-seed{margin-top:5px;color:#69717b;font-family:Consolas,monospace}\n.table-wrap,.result-table-wrap,.history-table-wrap,.scroll{max-height:none!important;overflow-y:visible!important;overflow-x:auto!important}\n.tab-panel{overflow:visible!important}\n.ne-document{overflow-x:hidden!important}\n@container ne-equipment (max-width:900px){.enhance-grid{grid-template-columns:1fr}.enhance-equip-summary{grid-template-columns:1fr}}\n\n\n#directSaveFile,#archiveImportButton,.archive-actions,.archive-summary,.save-tip,\n[id*=\"archive\"][class*=\"action\"],[class*=\"archive\"][class*=\"action\"]{display:none!important}\n\n\n*{scrollbar-color:#b8bec6 #f4f6f8!important}\n.ne-document,.ne-document{\n  background:#f4f6f8!important;\n  background-image:none!important;\n  color:#20242a!important;\n}\n.ne-document *{\n  color:#20242a!important;\n  text-shadow:none!important;\n  box-shadow:none!important;\n}\n.ne-document,main,section,article,aside,header,footer,nav,div,form,fieldset,\n.app-container,.equip-app,.content,.workspace,.panel,.tab-panel,.config-panel,\n.archive-summary,.history-panel,.section,.box,.result-panel,.make-panel,\n.jianwang-panel,.drop-panel,.manual-panel,.action-panel,.preview-panel,\n.make-result,.preview-area,.table-wrap,.result-table-wrap,.history-table-wrap{\n  background-color:transparent!important;\n  background-image:none!important;\n}\n.panel,.tab-panel,.config-panel,.history-panel,.section,.box,.result-panel,\n.make-panel,.jianwang-panel,.drop-panel,.manual-panel,.action-panel,\n.preview-panel,.enhance-side,.enhance-summary-panel,.enh-card{\n  background:#ffffff!important;\n  border-color:#d4d9df!important;\n}\ntable,thead,tbody,tr,td{background:#fff!important;color:#20242a!important}\nth{\n  background:#eef1f4!important;\n  color:#20242a!important;\n}\ninput,select,textarea{\n  background:#fff!important;\n  color:#20242a!important;\n  border-color:#bfc6ce!important;\n}\nbutton,.btn{\n  background:#fff!important;\n  color:#20242a!important;\n  border-color:#bfc6ce!important;\n}\nbutton.active,.tab-btn.active,.btn-primary,.primary{\n  background:#355f9a!important;\n  color:#fff!important;\n  border-color:#355f9a!important;\n}\nbutton.active *, .tab-btn.active *, .btn-primary *, .primary *{\n  color:#fff!important;\n}\na{color:#355f9a!important}\nsmall,.small,.muted,.hint,.meta-text,.help-text,.enh-seed{\n  color:#69717b!important;\n}\npre,code,.mono{\n  background:#f7f8fa!important;\n  color:#20242a!important;\n}\n[class*=\"dark\"],[class*=\"black\"],[class*=\"night\"],\n[style*=\"#0\"],[style*=\"#1\"],[style*=\"#2\"]{\n  background-color:transparent!important;\n  background-image:none!important;\n  color:#20242a!important;\n}\n\n\n#xilianSourceFilter,\n#xilianTextFilter,\n#shenglianEquipSelect,\n#shenglianSourceFilter,\n#shenglianTextFilter,\n#btnShenglianOnce,\n#shenglianHint,\n.shenglian-only,\nlabel[for=\"shenglianEquipSelect\"]{display:none!important}\n\n.equip-card-list{\n  display:grid;\n  grid-template-columns:repeat(auto-fit,minmax(300px,1fr));\n  gap:8px;\n  margin-top:10px;\n}\n.equip-pick-card{\n  border:1px solid #ccd1d7;\n  border-radius:8px;\n  background:#fff;\n  padding:9px;\n  cursor:pointer;\n  transition:.12s;\n}\n.equip-pick-card:hover{background:#f5f7fa}\n.equip-pick-card.selected{\n  border-color:#355f9a;\n  background:#eef4fb;\n  outline:2px solid #b7cae2;\n}\n.equip-pick-title{\n  display:flex;justify-content:space-between;gap:8px;align-items:center;\n  font-size:13px;font-weight:700;margin-bottom:5px\n}\n.equip-pick-meta{font-size:11px;color:#69717b;margin-bottom:5px}\n.equip-pick-options{font-size:11px;line-height:1.55}\n.equip-pick-badge{\n  display:inline-block;padding:1px 6px;border-radius:999px;border:1px solid #c7cdd4;\n  margin-right:4px;background:#fff\n}\n.equip-pick-auto{color:#355f9a;font-weight:700}\n.refine-controls-only{margin-top:10px}\n.refine-controls-only .equip-filter-row{display:none!important}\n.refine-controls-only .config-panel{border:0!important;padding:0!important}\n.table-wrap,.result-table-wrap,.history-table-wrap,.scroll{\n  max-height:none!important;overflow-y:visible!important;overflow-x:auto!important\n}\n\n\n.archive-summary,#tabBar{display:none!important}\n.equip-app{padding:0!important}\n.jh-shell{padding:8px 0 20px}\n.jh-home-grid{\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));\n  gap:8px;margin:8px 0 12px\n}\n.jh-home-btn{\n  text-align:left;padding:12px;border:1px solid #cfd5dc;border-radius:9px;\n  background:#fff;cursor:pointer\n}\n.jh-home-btn:hover{background:#f5f7fa}\n.jh-home-btn strong{display:block;font-size:14px;margin-bottom:3px}\n.jh-home-btn span{font-size:11px;color:#69717b}\n.jh-toolbar{\n  display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:8px 0\n}\n.jh-back{\n  padding:6px 10px;border:1px solid #bfc6ce;border-radius:7px;background:#fff;cursor:pointer\n}\n.jh-title{font-size:17px;font-weight:700}\n.jh-subtabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}\n.jh-subtabs button{\n  padding:7px 10px;border:1px solid #bfc6ce;border-radius:7px;background:#fff;cursor:pointer\n}\n.jh-subtabs button.active{background:#355f9a;color:#fff;border-color:#355f9a}\n.jh-char-grid,.jh-equip-grid{\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px\n}\n.jh-char-card,.jh-equip-card{\n  border:1px solid #cfd5dc;border-radius:9px;background:#fff;padding:10px;cursor:pointer\n}\n.jh-char-card:hover,.jh-equip-card:hover{background:#f5f7fa}\n.jh-equip-card.selected{border-color:#355f9a;background:#eef4fb}\n.jh-equip-name{font-weight:700;margin-bottom:4px}\n.jh-meta{font-size:11px;color:#69717b;margin-bottom:5px}\n.jh-options{font-size:11px;line-height:1.55}\n.jh-pill{\n  display:inline-block;padding:1px 6px;margin:2px 3px 2px 0;\n  border:1px solid #c9d0d7;border-radius:999px;background:#fff\n}\n.jh-detail{margin-top:10px;border:1px solid #cfd5dc;border-radius:9px;background:#fff;padding:11px}\n.jh-detail-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}\n.jh-detail-actions button{\n  padding:7px 10px;border:1px solid #355f9a;border-radius:7px;background:#355f9a;color:#fff;cursor:pointer\n}\n.jh-view[hidden]{display:none!important}\n#panelMake,#panelEnhance,#panelStrong,#panelJianwang,#panelDrop{margin-top:8px}\n#panelEnhance .equip-card-list,#panelEnhance #enhanceEquipSummary{display:none!important}\n#panelEnhance .config-panel:first-child{display:none!important}\n#panelEnhance .refine-controls-only{margin-top:0!important}\n#panelStrong .equip-filter-row{display:none!important}\n#specialAttachEquipSelect,#strongEquipSelect,#xilianEquipSelect{max-width:100%}\n.table-wrap,.result-table-wrap,.history-table-wrap,.scroll{max-height:none!important;overflow-y:visible!important;overflow-x:auto!important}\n\n\n.ne-document,.ne-document,button,input,select,textarea,table,th,td,\n.app-container,.equip-app,.jh-shell,.panel,.tab-panel,.config-panel,\n.jh-home-btn,.jh-char-card,.jh-equip-card,.jh-detail{\n  font-family:Arial,\"Malgun Gothic\",\"맑은 고딕\",sans-serif!important;\n}\n.ne-document{font-size:13px!important}\nbutton,input,select,textarea{font-size:12px!important}\ntable{font-size:12px!important}\n\n\n/* 세수 시뮬레이터와 장비 내부 메뉴 글꼴 완전 통일 */\n#jhEquipmentShell,\n#jhEquipmentShell *,\n#panelMake,\n#panelMake *,\n#panelEnhance,\n#panelEnhance *,\n#panelStrong,\n#panelStrong *,\n#panelJianwang,\n#panelJianwang *,\n#panelDrop,\n#panelDrop *,\n.jh-home-btn,\n.jh-home-btn *,\n.jh-toolbar,\n.jh-toolbar *,\n.jh-title,\n.jh-subtabs,\n.jh-subtabs *,\n.jh-char-card,\n.jh-char-card *,\n.jh-equip-card,\n.jh-equip-card *,\n.jh-detail,\n.jh-detail *,\n.tab-btn,\n.tab-btn *,\n.panel-header,\n.panel-header *,\n.enhance-side-title,\n.config-group,\n.config-group *,\nbutton,\nbutton *,\nlabel,\nlabel *,\nstrong,\nb,\nspan,\nh1,h2,h3,h4,h5,h6{\n  font-family:Arial,\"Malgun Gothic\",\"맑은 고딕\",sans-serif!important;\n  letter-spacing:normal!important;\n  font-style:normal!important;\n}\n\n/* 세수 UI와 메뉴 계층도 맞춤 */\n.jh-home-btn strong,\n.jh-title,\n.enhance-side-title,\n.panel-header h2{\n  font-size:14px!important;\n  font-weight:700!important;\n  line-height:1.35!important;\n}\n.jh-home-btn span,\n.jh-meta,\n.meta-text,\n.small,\n.muted{\n  font-size:11px!important;\n  line-height:1.45!important;\n}\n.jh-subtabs button,\n.jh-back,\n.tab-btn{\n  font-size:12px!important;\n  font-weight:400!important;\n}\n.jh-subtabs button.active,\n.tab-btn.active{\n  font-weight:700!important;\n}\n\n\n/* Roboking jianghu-helper의 장비 흐름을 60014 데이터/세이브 구조에 맞춰 통합한 UI */\n.ne-document,.ne-document{overflow-x:hidden!important}\n.app-container.equip-app{max-width:1040px!important;margin:0 auto!important;padding:6px 10px 20px!important}\n.rb-equip-nav{display:flex;gap:4px;align-items:center;overflow-x:auto;padding:6px 0 7px;margin:0 0 3px;border-bottom:1px solid #d7dce2;white-space:nowrap;position:sticky;top:0;background:#f4f6f8!important;z-index:30}\n.rb-equip-nav button{flex:0 0 auto;border:0!important;border-radius:6px!important;padding:8px 12px!important;background:transparent!important;color:#4c5662!important;font-size:12px!important;cursor:pointer}\n.rb-equip-nav button:hover{background:#e9edf2!important}\n.rb-equip-nav button.active{background:#355f9a!important;color:white!important;font-weight:700!important}\n.rb-equip-caption{font-size:11px;color:#69717b;padding:4px 2px 8px;line-height:1.45}\n#jhHome{display:none!important}\n#jhEquipmentShell{padding:0!important}\n.jh-toolbar{display:none!important}\n#panelMake,#panelEnhance,#panelStrong,#panelJianwang,#panelDrop{margin-top:4px!important}\n.config-panel,.action-panel,.history-panel,.manual-panel,.preview-panel{border:1px solid #d9dee4!important;border-radius:8px!important;padding:10px 12px!important;margin:7px 0!important;background:#fff!important}\n.panel-header{display:flex!important;align-items:baseline!important;justify-content:space-between!important;gap:8px!important;margin-bottom:8px!important}\n.panel-header h2{margin:0!important;font-size:14px!important}\n.config-row{display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:8px!important;align-items:end!important;margin:0 0 8px!important}\n.config-group{grid-column:span 4!important;min-width:0!important;margin:0!important}\n.config-group.grow{grid-column:span 8!important}\n.config-group label{display:block!important;margin-bottom:3px!important;font-size:11px!important;color:#5f6873!important}\n.config-group input,.config-group select{width:100%!important;min-height:34px!important;padding:5px 8px!important;border-radius:6px!important}\n.action-buttons{display:flex!important;gap:6px!important;flex-wrap:wrap!important;margin:0!important}\n.action-buttons .btn{padding:7px 11px!important;border-radius:6px!important}\n.cost-hint,.lucky-hint{padding:6px 8px!important;margin:5px 0!important;border-radius:6px!important;font-size:11px!important;line-height:1.45!important;background:#f7f8fa!important;border:1px solid #e3e7eb!important}\n.table-wrap,.result-table-wrap,.history-table-wrap{border:1px solid #e0e4e8!important;border-radius:7px!important;max-width:100%!important;overflow:auto!important}\n.preview-table th,.preview-table td,table th,table td{padding:5px 6px!important;font-size:11px!important;line-height:1.35!important}\n.equip-card-list,.jh-equip-grid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))!important;gap:6px!important}\n.equip-pick-card,.jh-equip-card{padding:8px!important;border-radius:7px!important}\n#panelMake > section:nth-of-type(1){margin-top:0!important}\n#panelEnhance .config-panel:first-child{display:none!important}\n#xilianEquipSelect,#strongEquipSelect,#specialAttachEquipSelect{display:block!important;width:100%!important;min-height:36px!important}\n#jhBagView{padding:2px 0 10px}\n#jhBagView .jh-toolbar{display:flex!important}\n@container ne-equipment (max-width:720px){\n .app-container.equip-app{padding:4px 6px 16px!important}\n .config-group,.config-group.grow{grid-column:1/-1!important}\n .rb-equip-nav button{padding:7px 9px!important}\n}\n\n\n.ne-document,.ne-document{max-width:100%!important;overflow-x:auto!important}\n#rk218{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}\n#rk218 .scroll218{width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;scrollbar-gutter:stable both-edges!important}\n#rk218 .tbl218{width:max-content!important;min-width:100%!important;max-width:none!important;table-layout:auto!important}\n#rk218 .tbl218 th,#rk218 .tbl218 td{white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important}\n#rk218 .tbl218 th{white-space:normal!important;max-width:180px}\n#rk218 .tbl218 td.ctr,#rk218 .tbl218 td.num{white-space:nowrap!important}\n#rk218 .region-grid223,#rk218 .unique-grid223{grid-template-columns:minmax(0,1fr)!important}\n#rk218 .region-route223,#rk218 .unique-route223{min-width:0!important;max-width:100%!important}\n@container ne-equipment (max-width:760px){\n #rk218 .tbl218{font-size:10px!important}\n #rk218 .tbl218 th,#rk218 .tbl218 td{padding:5px 4px!important}\n}\n\n\n.ne-document,.ne-document{max-width:100%;overflow-x:hidden!important}\n#rk218{max-width:none!important;width:100%!important;min-width:0!important;padding-left:8px!important;padding-right:8px!important;overflow:visible!important}\n#rk218 details,#rk218 .box218,#rk218 .bbody,#rk218 #rmain,#rk218 .mini,#rk218 .grid218{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}\n#rk218 .scroll218,#rk218 .regionScroll225{display:block!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:visible!important;-webkit-overflow-scrolling:touch;box-sizing:border-box!important;padding-bottom:8px!important}\n#rk218 .tbl218,#rk218 .regionTbl225{width:max-content!important;min-width:100%!important;max-width:none!important;table-layout:auto!important;border-collapse:collapse!important}\n#rk218 .tbl218 th,#rk218 .tbl218 td,#rk218 .regionTbl225 th,#rk218 .regionTbl225 td{white-space:nowrap!important;word-break:normal!important;overflow:visible!important;max-width:none!important}\n#rk218 .regionTbl225 th{min-width:145px!important}\n#rk218 .regionTbl225 th.sticky225,#rk218 .regionTbl225 td.sticky225{min-width:44px!important;width:44px!important;left:0;position:sticky;z-index:3;background:#fff}\n#rk218 .regionTbl225 thead th{position:sticky;top:0;z-index:4;background:#f3f5f7}\n#rk218 .regionTbl225 thead th.sticky225{z-index:6}\n#rk218 .props{display:flex!important;flex-wrap:wrap!important;gap:5px!important;min-width:0!important}\n#rk218 .quality226{font-weight:800}\n#rk218 .q-green226{color:#2f9e44!important}\n#rk218 .q-blue226{color:#2677d9!important}\n#rk218 .q-purple226{color:#8a4fd3!important}\n#rk218 .q-orange226{color:#d97706!important}\n#rk218 .q-red226{color:#d63b32!important}\n#rk218 .region-prop226{color:#8a4fd3!important;font-weight:700}\n#rk218 .special-prop226{color:#d63b32!important;font-weight:700}\n#rk218 .normal-prop226{color:inherit}\n#rk218 .r225ext,#rk218 .r225reg,#rk218 .r225spec{white-space:nowrap!important}\n#rk218 .recipe-card,#rk218 .identity,#rk218 .budget{min-width:0!important;max-width:100%!important}\n@container ne-equipment (max-width:760px){#rk218{padding:6px!important}.rk218-top{position:static!important}.rk218-nav{overflow-x:auto;flex-wrap:nowrap!important;padding-bottom:4px}.rk218-nav button{flex:0 0 auto}.recipe-card,.identity,.budget,.grid218{grid-template-columns:1fr!important}}\n\n\n.ne-document{--bg-primary:#f4f6f8!important;--bg-secondary:#ffffff!important;--bg-card:#ffffff!important;--bg-card-hover:#f7f8fa!important;--border-color:#d4d9df!important;--border-accent:#9aa4af!important;--text-primary:#20242a!important;--text-secondary:#5f6872!important;--text-muted:#7b848e!important;--white:#20242a!important;--white-dim:#69717b!important}\n.ne-document,.ne-document{background:#f4f6f8!important;color:#20242a!important;color-scheme:light!important}\ninput,select,textarea,button,.config-panel,.manual-panel,.action-panel,.result-panel,.preview-panel,.cost-hint,.cost-chip,.cost-badge,.stat-value,.seed-box,.panel-header,.jh-toolbar{background:#fff!important;color:#20242a!important}\n#rk218{max-width:none!important;width:100%!important;background:#f4f6f8!important;color:#20242a!important}\n#rk218 .box218,#rk218 .mini,#rk218 .rb-detail233,#rk218 .rb-card233,#rk218 .rk-detail-head233,#rk218 .grp218,#rk218 .recipe-card{background:#fff!important;color:#20242a!important}\n#rk218 .rk-detail-head233{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border:1px solid #d9dde2;border-radius:8px;padding:12px;margin-bottom:8px;flex-wrap:wrap}\n#rk218 .rb-detail233{border:1px solid #d9dde2;border-radius:8px;padding:10px}\n#rk218 .rb-controls233{display:flex;gap:10px;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;margin:8px 0;padding:8px;border:1px solid #e0e4e8;border-radius:7px;background:#fafbfc!important}\n#rk218 .rrows233 p{margin:4px 0}\n#rk218 .row-best233 td{font-weight:700;background:#f7f2fb!important}\n#rk218 .tbl218,#rk218 .regionTbl225{width:max-content!important;min-width:100%!important;max-width:none!important;table-layout:auto!important}\n#rk218 .scroll218,#rk218 .regionScroll225{width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:visible!important;display:block!important}\n#rk218 .tbl218 th,#rk218 .tbl218 td,#rk218 .regionTbl225 th,#rk218 .regionTbl225 td{white-space:nowrap!important;word-break:keep-all!important;overflow:visible!important}\n#rk218 .tbl218 th{background:#f1f3f5!important;color:#20242a!important}\n\n\n#rk218{font-size:14px!important}\n#rk218 .rk218-nav,#rk218 .tabs218,#rk218 .rb-equip-nav{gap:8px!important}\n#rk218 .rk218-nav button,#rk218 .tabs218 button,#rk218 .rb-equip-nav button,#rk218 .jh-home-btn{font-size:14px!important;min-height:38px!important}\n#rk218 details.box218>summary{font-size:15px!important;font-weight:800!important;padding:11px 12px!important}\n#rk218 .regionbar225{padding:10px 12px!important;background:#fff!important;border:1px solid #d9dee5!important;border-radius:9px!important;margin-bottom:10px!important}\n#rk218 .regionbar225 label,#rk218 .regionbar225 .note218{font-size:13px!important}\n#rk218 .regionScroll225{border-radius:10px!important;border-color:#cfd6de!important;background:#fff!important;max-height:none!important}\n#rk218 .regionTbl225 th{font-size:13px!important;text-align:center!important;padding:10px 12px!important;background:#eef2f6!important}\n#rk218 .regionTbl225 td{font-size:13px!important;padding:9px 10px!important;vertical-align:middle!important;border-bottom:1px solid #edf0f3!important}\n#rk218 .regionTbl225 tbody tr:nth-child(even) td{background:#fafbfc!important}\n#rk218 .regionTbl225 tbody tr:hover td{background:#f2f6fb!important}\n#rk218 .regionTbl225 td.region-click231{cursor:pointer!important;min-width:190px!important}\n#rk218 .r239-cell{display:grid!important;gap:5px!important;min-width:170px!important}\n#rk218 .r239-head{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;margin:0!important;font-size:14px!important}\n#rk218 .r239-line{display:flex!important;align-items:center!important;gap:6px!important;justify-content:flex-start!important;white-space:nowrap!important;margin:0!important;font-size:12.5px!important}\n#rk218 .r239-label{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:34px!important;padding:2px 5px!important;border-radius:5px!important;background:#eef1f4!important;color:#5e6872!important;font-size:11px!important;font-weight:700!important}\n#rk218 .pity-badge239{display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:2px 7px!important;border-radius:999px!important;background:#fff1d6!important;border:1px solid #e5b84b!important;color:#9a6500!important;font-size:11px!important;font-weight:900!important;line-height:1.35!important;vertical-align:middle!important}\n#rk218 .res{padding:11px 12px!important;border-radius:9px!important;border:1px solid #d9dee5!important;background:#fff!important;margin-bottom:7px!important}\n#rk218 .res:hover{border-color:#8ca8c8!important;background:#f7faff!important}\n#rk218 .resname{font-size:15px!important;font-weight:800!important}\n#rk218 .meta{font-size:12.5px!important;line-height:1.55!important}\n#rk218 .props{gap:6px!important;margin-top:6px!important}\n#rk218 .tag{font-size:12px!important;padding:3px 7px!important}\n#rk218 .rk-detail-head233{padding:14px!important;border-radius:10px!important}\n#rk218 .rk-detail-head233 b{font-size:17px!important}\n#rk218 .detail-table218 th,#rk218 .detail-table218 td{font-size:13px!important;padding:8px 10px!important;text-align:center!important}\n#rk218 .back218{font-size:13px!important;font-weight:700!important;padding:8px 12px!important}\n@container ne-equipment (max-width:760px){#rk218{font-size:13px!important}#rk218 .regionTbl225 td.region-click231{min-width:165px!important}#rk218 .r239-cell{min-width:150px!important}}\n\n\n.reqcomposer257{display:grid!important;grid-template-columns:minmax(180px,1fr) minmax(120px,.8fr) auto;gap:8px;align-items:center;margin:6px 0 8px}.reqcomposer257 select,.reqcomposer257 input{width:100%;min-height:36px}.req-current257{flex:1;font-weight:700}.reqrow.active257{background:#f7f8fa;border-radius:8px;padding:6px 8px}.reqsec{padding:8px 0;border-bottom:1px solid #eceff3}.reqsec:last-child{border-bottom:0}@container ne-equipment (max-width:720px){.reqcomposer257{grid-template-columns:1fr}.reqcomposer257 .rbtn{width:100%}}\n\n\n#rk218 #requips .chip{max-width:220px}\n#rk218 .city-list258{display:grid;gap:7px;margin-top:10px}\n#rk218 .city-result258{display:grid;grid-template-columns:minmax(100px,180px) 1fr;align-items:center;gap:8px;width:100%;padding:9px 11px;border:1px solid #d9dee7;border-radius:9px;background:#fff;text-align:left;cursor:pointer}\n#rk218 .city-result258:hover,#rk218 .city-result258.on{border-color:#667085;box-shadow:0 0 0 2px rgba(102,112,133,.12)}\n#rk218 .city-result258 .region-prop226{justify-self:start;font-weight:700}\n#rk218 .group-result258{padding:14px 16px}\n\n\n#rk218 .pity-group260{border-color:#d9b25f!important;background:#fffdf7!important}\n#rk218 .pity-variants260{display:grid;gap:9px;margin-top:9px}\n#rk218 .pity-variant260{padding:9px 10px;border:1px solid #e4e7ec;border-radius:10px;background:#fff}\n#rk218 .pity-variant260 .city-list258{margin-top:6px}\n\n\n#rk218 #rlist .chip,#rk218 #ruse .chip{max-width:100%;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.3;text-align:left}\n#rk218 .search-cost263{margin-top:6px;padding:6px 8px;border:1px solid #dfe4ea;border-radius:6px;background:#f8fafc;color:#3f4a56}\n\n\n.search-progress264{display:grid;gap:6px;margin-top:8px}.search-progress264 .bar{height:10px;border-radius:999px;overflow:hidden;background:rgba(127,127,127,.18)}.search-progress264 .bar i{display:block;height:100%;width:0%;background:currentColor;transition:width .08s linear}.search-progress264 .line{font-size:12px;opacity:.82}.search-progress264 .counts{display:flex;gap:10px;flex-wrap:wrap;font-size:12px}.search-progress264 .counts b{font-variant-numeric:tabular-nums}\n\n\n/* v2.81 mobile: equipment UI only. Desktop layout stays unchanged. */\n@container ne-equipment (max-width: 760px){\n  .ne-document,.ne-document{width:100%!important;max-width:100%!important;overflow-x:hidden!important;-webkit-text-size-adjust:100%}\n  .ne-document{font-size:14px!important}\n  .app-container,.app-container.equip-app,.equip-app{width:100%!important;max-width:100%!important;box-sizing:border-box!important;padding:4px 6px 18px!important;margin:0!important}\n  .rb-equip-nav{margin:0 -2px 4px!important;padding:5px 2px 7px!important;gap:3px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important}\n  .rb-equip-nav::-webkit-scrollbar{display:none}\n  .rb-equip-nav button{min-height:42px!important;padding:8px 11px!important;font-size:12.5px!important;white-space:nowrap!important;touch-action:manipulation}\n  .rb-equip-caption{padding:4px 3px 7px!important;font-size:10.5px!important;line-height:1.4!important}\n  .jh-shell,#jhEquipmentShell{width:100%!important;max-width:100%!important;min-width:0!important}\n  .jh-home-grid{grid-template-columns:1fr!important;gap:6px!important}\n  .jh-home-btn{min-height:58px!important;padding:10px 11px!important}\n  .config-panel,.action-panel,.history-panel,.manual-panel,.preview-panel,.panel,.card{max-width:100%!important;min-width:0!important;box-sizing:border-box!important;padding:9px!important;margin:6px 0!important}\n  .panel-header{align-items:flex-start!important;flex-wrap:wrap!important}\n  .config-row,.enhance-grid,.enhance-equip-summary,.auto-wash-role-grid,.ai-settings-grid{grid-template-columns:1fr!important;display:grid!important;gap:7px!important}\n  .config-group{min-width:0!important;width:100%!important}\n  input,select,textarea,button,.btn{max-width:100%!important;box-sizing:border-box!important}\n  input,select,textarea{font-size:16px!important}\n  button,.btn{min-height:40px;touch-action:manipulation}\n  .action-buttons{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}\n  .tab-bar,.tab-buttons,.tab-nav,.tabs,.jh-subtabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;gap:4px!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important}\n  .tab-bar::-webkit-scrollbar,.tab-buttons::-webkit-scrollbar,.tab-nav::-webkit-scrollbar,.tabs::-webkit-scrollbar,.jh-subtabs::-webkit-scrollbar{display:none}\n  .tab-btn,.tab-buttons button,.tab-nav button,.tabs button,.jh-subtabs button{flex:0 0 auto!important;min-height:40px!important;white-space:nowrap!important}\n  .archive-summary-info{grid-template-columns:1fr 1fr!important;gap:6px!important}\n  .archive-summary-actions{grid-template-columns:1fr 1fr!important}\n  #rk218{width:100%!important;max-width:100%!important;min-width:0!important;padding:4px!important;box-sizing:border-box!important}\n  #rk218 .rk218-top{position:static!important}\n  #rk218 .rk218-nav,#rk218 .tabs218,#rk218 .chips,#rk218 .route{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;max-width:100%!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important}\n  #rk218 .rk218-nav::-webkit-scrollbar,#rk218 .tabs218::-webkit-scrollbar,#rk218 .chips::-webkit-scrollbar,#rk218 .route::-webkit-scrollbar{display:none}\n  #rk218 .rk218-nav button,#rk218 .tabs218 button,#rk218 .chip,#rk218 .tag{flex:0 0 auto!important;white-space:nowrap!important}\n  #rk218 .tabs218 button,#rk218 .chip,#rk218 .rbtn{min-height:40px!important;padding:8px 10px!important}\n  #rk218 .recipe-card,#rk218 .identity,#rk218 .budget,#rk218 .grid218,#rk218 .region-grid223,#rk218 .unique-grid223,#rk218 .jw-target223{grid-template-columns:1fr!important;max-width:100%!important;min-width:0!important}\n  #rk218 .recipe-card>* ,#rk218 .identity>* ,#rk218 .budget>* ,#rk218 .grid218>*{min-width:0!important;max-width:100%!important}\n  #rk218 .grp218{min-width:0!important;max-width:100%!important}\n  #rk218 .sentence,#rk218 .meta,#rk218 .note218,#rk218 .mini,#rk218 .rb-detail233{overflow-wrap:anywhere!important;word-break:keep-all!important}\n  #rk218 .scroll218{width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;border-radius:7px!important}\n  #rk218 .scroll218 .tbl218{width:max-content!important;min-width:620px!important;table-layout:auto!important}\n  #rk218 .tbl218 th,#rk218 .tbl218 td{white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;padding:6px 7px!important;font-size:11.5px!important}\n  #rk218 .rb-detail233{padding:8px!important;max-width:100%!important;box-sizing:border-box!important}\n  #rk218 .detail-region277{margin:0 0 7px!important;padding:7px 9px!important;max-width:100%!important;box-sizing:border-box!important}\n  #rk218 .search-progress264 .counts{display:grid!important;grid-template-columns:1fr 1fr!important;gap:4px!important}\n}\n@container ne-equipment (max-width: 420px){\n  .rb-equip-nav button{padding:8px 9px!important;font-size:12px!important}\n  .action-buttons{grid-template-columns:1fr 1fr!important}\n  #rk218 .scroll218 .tbl218{min-width:560px!important}\n  #rk218 .tbl218 th,#rk218 .tbl218 td{font-size:11px!important;padding:5px 6px!important}\n}\n\n\n#rk218 .auto339-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n#rk218 .auto339-box{border:1px solid #d9dee5;border-radius:9px;background:#fff;padding:10px}\n#rk218 .auto339-box b{display:block;margin-bottom:6px}\n#rk218 .auto339-row{display:flex;gap:7px;align-items:center;flex-wrap:wrap}\n#rk218 .auto339-results{display:grid;gap:9px;margin-top:12px}\n#rk218 .auto339-result{border:1px solid #d9dee5;border-radius:9px;background:#fff;padding:11px;cursor:pointer}\n#rk218 .auto339-result:hover{border-color:#7c8fb5;background:#f8fbff}\n#rk218 .auto339-title{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}\n#rk218 .auto339-props{font-size:12px;line-height:1.6;margin-top:6px}\n#rk218 .auto339-refine{margin-top:7px;padding-top:7px;border-top:1px dashed #d9dee5;font-size:12px;line-height:1.55}\n#rk218 .auto339-progress{margin:8px 0;font-size:12px;color:#56606b}\n@container ne-equipment (max-width:760px){#rk218 .auto339-grid{grid-template-columns:1fr}}\n\n\n#rk218 .auto339-grade{display:inline-flex;align-items:center;gap:4px;margin-left:6px}\n#rk218 .auto339-inline{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:6px}\n#rk218 .auto339-region{display:inline-flex;padding:2px 7px;border:1px solid #d8a7e6;border-radius:999px;background:#fff2ff;color:#9a2db8;font-weight:800}\n#rk218 .auto339-material{display:inline-flex;padding:2px 7px;border:1px solid #e6c07b;border-radius:999px;background:#fff8e8;color:#9a6700;font-weight:800}\n#rk218 .auto339-mang{display:inline-flex;padding:2px 7px;border:1px solid #84c9b3;border-radius:999px;background:#effbf7;color:#177154;font-weight:800}\n\n\n#rk218 .auto339-grade{display:inline-flex;align-items:center;gap:4px;margin-left:6px}\n#rk218 .auto339-inline{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:6px}\n#rk218 .auto339-region{display:inline-flex;padding:2px 7px;border:1px solid #d8a7e6;border-radius:999px;background:#fff2ff;color:#9a2db8;font-weight:800}\n#rk218 .auto339-material{display:inline-flex;padding:2px 7px;border:1px solid #e6c07b;border-radius:999px;background:#fff8e8;color:#9a6700;font-weight:800}\n#rk218 .auto339-mang{display:inline-flex;padding:2px 7px;border:1px solid #84c9b3;border-radius:999px;background:#effbf7;color:#177154;font-weight:800}\n#rk218 .auto342-cardgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,380px);gap:14px;align-items:start}\n#rk218 .auto342-slots{border-left:1px solid #e1e5e9;padding-left:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}\n#rk218 .auto342-slot{border:1px solid #dde3e8;border-radius:7px;background:#f8fafc;padding:7px 9px;font-size:12px}\n#rk218 .auto342-slot b{display:block;font-size:10px;color:#6b7280;margin-bottom:2px}\n#rk218 .auto342-total{grid-column:1/-1;border-color:#b9c7d8;background:#f0f6fc;font-weight:800}\n@container ne-equipment (max-width:760px){#rk218 .auto342-cardgrid{grid-template-columns:1fr}#rk218 .auto342-slots{border-left:0;border-top:1px solid #e1e5e9;padding-left:0;padding-top:10px}}\n\n\n#rk218 .auto339-grade{display:inline-flex;align-items:center;gap:4px;margin-left:6px}\n#rk218 .auto339-inline{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:6px}\n#rk218 .auto339-region{display:inline-flex;padding:2px 7px;border:1px solid #d8a7e6;border-radius:999px;background:#fff2ff;color:#9a2db8;font-weight:800}\n#rk218 .auto339-material{display:inline-flex;padding:2px 7px;border:1px solid #e6c07b;border-radius:999px;background:#fff8e8;color:#9a6700;font-weight:800}\n#rk218 .auto339-mang{display:inline-flex;padding:2px 7px;border:1px solid #84c9b3;border-radius:999px;background:#effbf7;color:#177154;font-weight:800}\n#rk218 .auto343-proprow{display:grid;grid-template-columns:minmax(260px,1fr) auto;gap:14px;align-items:start;margin-top:6px}\n#rk218 .auto343-refine-inline{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center}\n#rk218 .auto343-refine-inline span{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border:1px solid #dce2e8;border-radius:6px;background:#f8fafc;font-size:11px;white-space:nowrap}\n#rk218 .auto343-refine-inline b{font-size:10px;color:#6b7280}\n#rk218 .auto343-refine-inline .total{border-color:#b9c7d8;background:#f0f6fc;font-weight:800}\n@container ne-equipment (max-width:760px){#rk218 .auto343-proprow{grid-template-columns:1fr}.auto343-refine-inline{justify-content:flex-start}}\n\n\n#rk218 .auto345-region-picks,#rk218 .auto345-result-filter{display:flex;gap:6px;flex-wrap:wrap;align-items:center}\n#rk218 .auto345-region-picks button,#rk218 .auto345-result-filter button{border:1px solid #cbd3db;border-radius:999px;background:#fff;padding:5px 9px;font-size:11px;cursor:pointer}\n#rk218 .auto345-region-picks button.on,#rk218 .auto345-result-filter button.on{background:#2f5f9d;color:#fff;border-color:#2f5f9d;font-weight:800}\n#rk218 .auto345-region-picks .all.on,#rk218 .auto345-result-filter .all.on{background:#404852;border-color:#404852}\n#rk218 .auto345-filter-wrap{margin:10px 0 6px;padding:8px 10px;border:1px solid #dfe4e9;border-radius:8px;background:#f8fafc}\n#rk218 .auto345-optionrow{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start;margin-top:6px}\n#rk218 .auto345-optionblock{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:flex-start}\n#rk218 .auto345-optionblock>strong{font-size:11px;margin-right:2px}\n#rk218 .auto345-refine-chip{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border:1px solid #dce2e8;border-radius:6px;background:#f8fafc;font-size:11px;white-space:nowrap}\n#rk218 .auto345-refine-chip b{font-size:10px;color:#6b7280}\n#rk218 .auto345-refine-chip.total{border-color:#b9c7d8;background:#f0f6fc;font-weight:800}\n#rk218 .auto345-purple-note{display:inline-flex;margin-left:6px;padding:2px 7px;border-radius:999px;background:#f5ecff;border:1px solid #cda6e6;color:#7b37a6;font-size:10px;font-weight:800}\n\n\n#rk218 .auto346-base90{display:inline-flex;align-items:center;padding:7px 10px;border:1px solid #b8c7d8;border-radius:7px;background:#eef4fb;color:#274f7e;font-weight:800;font-size:12px;white-space:nowrap}\n#rk218 .auto345-region-picks button{transition:.12s ease}\n#rk218 .auto345-region-picks button.on{background:#355f9a!important;color:#fff!important;border-color:#274f7e!important;box-shadow:0 0 0 2px rgba(53,95,154,.18)!important;font-weight:900!important}\n#rk218 .auto346-region-summary{margin-top:7px;padding:6px 8px;border:1px solid #cdd8e5;border-radius:7px;background:#f5f8fc;color:#33485f;font-size:11px;line-height:1.45}\n#rk218 .auto346-result{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:12px;align-items:stretch}\n#rk218 .auto346-main{min-width:0}\n#rk218 .auto346-costside{border-left:1px solid #dfe4ea;padding-left:12px;display:flex;flex-direction:column;justify-content:center;gap:7px;font-size:11px}\n#rk218 .auto346-costtitle{font-weight:900;font-size:12px;color:#33404d;margin-bottom:2px}\n#rk218 .auto346-costside>div:not(.auto346-costtitle){display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #e3e7eb;padding-bottom:4px}\n#rk218 .auto346-costside span{font-variant-numeric:tabular-nums;font-weight:800}\n@container ne-equipment (max-width:760px){#rk218 .auto346-result{grid-template-columns:1fr}#rk218 .auto346-costside{border-left:0;border-top:1px solid #dfe4ea;padding-left:0;padding-top:9px}}\n\n\n#rk218 .auto349-filter-head{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:7px}\n#rk218 .auto349-sort{display:flex;gap:6px;flex-wrap:wrap}\n#rk218 .auto349-sort button{border:1px solid #cbd3db;border-radius:999px;background:#fff;padding:5px 9px;font-size:11px;cursor:pointer}\n#rk218 .auto349-sort button.on{background:#2f5f9d;color:#fff;border-color:#2f5f9d;font-weight:800}\n#rk218 .auto345-result-filter button.on{box-shadow:0 0 0 2px rgba(47,95,157,.18) inset}\n\n\n.ne-document{--rbg:#f5f6f7;--rc:#fff;--rl:#d9dde2;--rt:#252b32;--rm:#6b737c;--ra:#3f5f84;--ra2:#edf3fa;--good:#2f7655}\n.ne-document{background:var(--rbg)!important;color:var(--rt)!important;margin:0!important;font-family:system-ui,-apple-system,\"Noto Sans KR\",\"Malgun Gothic\",sans-serif!important}\n.ne-document>.app-container.equip-app{display:none!important}\n#rk218{max-width:1120px;margin:0 auto;padding:8px 10px 36px;box-sizing:border-box;color:var(--rt)}\n.rk218-top{position:sticky;top:0;z-index:100;background:rgba(245,246,247,.97);border-bottom:1px solid var(--rl);padding:7px 0;display:flex;gap:8px;align-items:center;justify-content:space-between}\n.rk218-nav{display:flex;gap:5px;flex-wrap:wrap}.rk218-nav button,.rbtn{appearance:none;border:1px solid var(--rl);background:#fff;color:#3c4650;border-radius:7px;padding:8px 11px;font-size:12px;cursor:pointer}.rk218-nav button.on,.rbtn.primary{background:var(--ra);color:#fff;border-color:var(--ra);font-weight:700}.rbtn:disabled{opacity:.45;cursor:not-allowed}\n.rsel{font-size:11px;color:var(--rm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}.rsel b{color:var(--rt)}\n.rhome{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:13px 0}.rhome button{background:var(--rc);border:1px solid var(--rl);border-radius:9px;padding:15px;text-align:left;cursor:pointer}.rhome b{display:block;font-size:15px;margin-bottom:5px}.rhome span{display:block;font-size:12px;line-height:1.55;color:var(--rm)}\n.box218{background:var(--rc);border:1px solid var(--rl);border-radius:9px;margin:10px 0;overflow:hidden}.box218>summary{cursor:pointer;padding:11px 13px;font-weight:700;font-size:13px;list-style:none}.box218>summary::-webkit-details-marker{display:none}.box218>summary:after{content:'▾';float:right;color:var(--rm)}.box218:not([open])>summary:after{content:'▸'}.bbody{padding:0 13px 13px}.note218{font-size:11px;color:var(--rm);line-height:1.55}.bad218{color:#a43b3b}.good218{color:var(--good)}\n.grp218{border:1px solid #e3e6e9;border-radius:8px;padding:9px;margin:8px 0}.glab{font-size:11px;font-weight:700;color:#59636e;margin-bottom:6px}.chips{display:flex;gap:5px;flex-wrap:wrap}.chip{border:1px solid #d8dde3;background:#fff;border-radius:999px;padding:6px 9px;font-size:11px;cursor:pointer}.chip.on{background:var(--ra2);border-color:#8da8c6;color:#244d77;font-weight:700}.chip.sep{margin-left:8px}\n.recipebar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.recipebar .spacer{flex:1}.recipe-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,1.25fr);gap:10px}.reqsec{border-top:1px solid #edf0f2;padding:8px 0}.reqhead{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700}.reqrow{display:grid;grid-template-columns:minmax(120px,1fr) 130px 34px;gap:5px;margin-top:6px}.reqrow select,.reqrow input,.num218,input.rinput,select.rinput{width:100%;box-sizing:border-box;border:1px solid #d8dde3;border-radius:6px;background:#fff;padding:7px 8px;font-size:12px;color:var(--rt)}\n.sentence{background:#f7f9fb;border-radius:7px;padding:9px;font-size:12px;line-height:1.6}.identity{display:grid;gap:7px}.budget{display:grid;grid-template-columns:repeat(3,minmax(120px,1fr));gap:7px}.budget label{font-size:11px;color:var(--rm)}.budget b{display:block;color:var(--rt);margin-bottom:4px}\n.progress218{height:6px;background:#edf0f2;border-radius:99px;overflow:hidden;margin:8px 0}.progress218 i{display:block;height:100%;background:var(--ra);width:0}.results{display:grid;gap:7px}.res{border:1px solid #dfe3e7;border-radius:8px;padding:10px;cursor:pointer;background:#fff}.res:hover,.res.on{border-color:#8ba6c4;background:#f8fbff}.reshead{display:flex;gap:8px;justify-content:space-between}.resname{font-weight:700;font-size:13px}.meta{font-size:11px;color:var(--rm);line-height:1.55}.props{font-size:11px;line-height:1.65;margin-top:5px}.tag{display:inline-block;border:1px solid #dce2e8;border-radius:999px;padding:2px 6px;margin:2px 3px 2px 0;font-size:10px;background:#fafbfc}.tag.ok{background:#edf8f2;border-color:#b9ddca;color:#31684b}\n.route{display:flex;gap:5px;align-items:center;flex-wrap:wrap;font-size:11px}.arrow218{color:#9aa2aa}.tabs218{display:flex;gap:5px;flex-wrap:wrap;border-bottom:1px solid #e5e8eb;padding-bottom:7px;margin-bottom:9px}.tabs218 button{border:0;background:transparent;padding:7px 9px;font-size:12px;cursor:pointer;border-radius:6px}.tabs218 button.on{background:var(--ra2);color:#244d77;font-weight:700}\n.grid218{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mini{border:1px solid #e1e5e8;border-radius:7px;padding:9px}.mini b{font-size:12px}.scroll218{overflow-x:auto;-webkit-overflow-scrolling:touch}.tbl218{width:100%;border-collapse:collapse;font-size:11px;min-width:620px}.tbl218 th,.tbl218 td{padding:7px 6px;border-bottom:1px solid #eceff1;text-align:left;vertical-align:top}.tbl218 th{background:#f7f8fa;position:sticky;top:0}.ctr{text-align:center!important}\n.stepbox{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.stepbox input{width:85px}.ownedgroup{margin:10px 0}.ownedgroup h3{font-size:12px;margin:7px 0}.ownedlist{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n@container ne-equipment (max-width:760px){#rk218{padding:5px 6px 28px}.rhome,.recipe-card,.grid218,.ownedlist{grid-template-columns:1fr}.budget{grid-template-columns:1fr}.rsel{display:none}.reqrow{grid-template-columns:minmax(0,1fr) 100px 34px}.rk218-top{align-items:flex-start}.rhome button{padding:11px}.box218{margin:7px 0}}\n.rk-grade-row256{display:flex;gap:6px;flex-wrap:wrap;margin:7px 0}.rk-grade-line256{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700}.rk-grade256{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--gb);background:var(--gback);color:var(--gc);padding:3px 7px;border-radius:999px;line-height:1}.rk-grade256 small{font-size:10px;color:inherit}.rk-grade256.is-red{--gc:#c9382f;--gback:#fff0ef;--gb:#efaaa5}.rk-grade256.is-gold{--gc:#9a6a00;--gback:#fff7dc;--gb:#e3c875}.rk-grade256.is-purple{--gc:#8b42b8;--gback:#f7ecff;--gb:#cda6e6}.rk-grade256.is-blue{--gc:#246ba8;--gback:#edf6ff;--gb:#9bc7ed}.rk-grade256.is-green{--gc:#27814f;--gback:#edf9f1;--gb:#9fd5b3}.rk-grade256.is-white{--gc:#626b75;--gback:#f4f5f6;--gb:#cfd4da}\n\n#rk218 .save-preset259{width:100%;margin-top:8px;padding:9px 12px;font-weight:800}\n#rk218 #ruse .chip.on{box-shadow:0 0 0 2px rgba(53,105,158,.12) inset}\n\n\n#rk218 .detail-region277{margin:-2px 0 8px;padding:7px 10px;border:1px solid #d8dde3;border-radius:7px;background:#f8f9fb;font-size:13px;display:inline-flex;align-items:center;gap:4px}\n#rk218 .detail-region277 b{font-size:14px}\n#rk218 .detail-region277 span{color:#6b7280;font-weight:800}\n\n\n#rk218 .back218{border:1px solid var(--rl);background:#fff;border-radius:6px;padding:6px 10px;margin:0 0 8px;cursor:pointer}\n#rk218 .ownedgroup218{margin:6px 0}\n#rk218 .ownedgroup218>summary{font-size:12px}\n#rk218 .unique218{cursor:pointer}\n#rk218 .rk218-jianwang-live{display:block!important;margin:0!important;background:#fff!important;color:#252b32!important}\n#rk218 .rk218-jianwang-live .jh-toolbar{display:none!important}\n#rk218 .rk218-jianwang-live .panel-header .meta-text,#rk218 .rk218-jianwang-live .cost-hint,#rk218 .rk218-jianwang-live .jianwang-rule-grid{display:none!important}\n\n#rk218 .search-hit272 td{font-weight:600}#rk218 .search-mj272{margin-bottom:8px}\n\n#rk218{max-width:1180px;width:100%}\n#rk218 .tbl218{min-width:0!important;width:100%!important;table-layout:auto!important}\n#rk218 .tbl218 th,#rk218 .tbl218 td{white-space:normal!important;overflow-wrap:anywhere!important;word-break:keep-all!important}\n#rk218 .scroll218{max-width:100%!important;overflow-x:auto!important}\n#rk218 .region-grid223,#rk218 .unique-grid223{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#rk218 .region-route223{min-width:0}\n#rk218 .region-route223 .tbl218{font-size:10.5px}\n#rk218 .region-route223 .tbl218 th:first-child,#rk218 .region-route223 .tbl218 td:first-child{width:38px}\n#rk218 .jw-target223{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#rk218 .jw-target223 .grp218{margin:0}\n@container ne-equipment (max-width:760px){#rk218 .region-grid223,#rk218 .unique-grid223,#rk218 .jw-target223{grid-template-columns:1fr}}\n\n\n#rk218 .regionbar225{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 8px}\n#rk218 .regionbar225 label{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700}\n#rk218 .regionScroll225{width:100%;max-width:100%;overflow:auto;border:1px solid #d8dde3;border-radius:6px;max-height:72vh;overscroll-behavior:contain}\n#rk218 .regionTbl225{width:max-content!important;min-width:100%!important;border-collapse:separate!important;border-spacing:0!important;table-layout:auto!important}\n#rk218 .regionTbl225 th,#rk218 .regionTbl225 td{white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;vertical-align:top;min-width:150px;max-width:360px}\n#rk218 .regionTbl225 th{position:sticky;top:0;z-index:3;background:#f3f5f7}\n#rk218 .regionTbl225 .sticky225{position:sticky;left:0;z-index:4;min-width:44px!important;width:44px!important;background:#f8f9fa;text-align:center}\n#rk218 .regionTbl225 thead .sticky225{z-index:5;background:#eef1f4}\n#rk218 .regionTbl225 th small{display:block;font-size:10px;font-weight:500;color:#7b838c;margin-top:2px}\n#rk218 .r225q{font-weight:700;margin-bottom:2px}\n#rk218 .r225ext{font-size:11px;color:#38414b}\n#rk218 .r225reg{font-size:11px;font-weight:700;color:#254f86;margin-top:3px}\n#rk218 .r225reg.none{font-weight:400;color:#9aa1a9}\n\n\n.ne-document,.ne-document{min-height:0!important;height:auto!important}\n#rk218{min-height:0!important;height:auto!important;padding-bottom:12px!important;overflow:visible!important}\n.ne-document,.ne-document{overflow-x:hidden!important;overflow-y:hidden!important;margin:0!important;padding:0!important}\n#rk218 .unique-seq-scroll227{width:100%!important;max-width:100%!important;overflow:auto!important;max-height:72vh!important;border:1px solid #d8dde3;border-radius:6px;overscroll-behavior:contain}\n#rk218 .unique-seq-table227{width:max-content!important;min-width:100%!important;border-collapse:separate!important;border-spacing:0!important;table-layout:auto!important}\n#rk218 .unique-seq-table227 th,#rk218 .unique-seq-table227 td{white-space:nowrap!important;min-width:150px!important;overflow:visible!important}\n#rk218 .unique-seq-table227 .sticky227{position:sticky;left:0;z-index:4;min-width:48px!important;width:48px!important;background:#fff!important;text-align:center}\n#rk218 .unique-seq-table227 thead th{position:sticky;top:0;z-index:5;background:#f3f5f7!important}\n#rk218 .unique-seq-table227 thead .sticky227{z-index:6;background:#eef1f4!important}\n\n\n#rk218{max-width:none!important;width:100%!important;min-width:0!important;padding-left:8px!important;padding-right:8px!important}\n#rk218 .bbody,#rk218 .grp218,#rk218 .mini,#rk218 .recipe-card,#rk218 #rmain{min-width:0!important;max-width:100%!important}\n#rk218 .scroll218,#rk218 .regionScroll225,#rk218 .unique-seq-scroll227{\n width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:visible!important;\n max-height:none!important;box-sizing:border-box!important;padding-bottom:10px!important;\n scrollbar-gutter:stable both-edges;overscroll-behavior-x:contain\n}\n#rk218 .tbl218,#rk218 .regionTbl225,#rk218 .unique-seq-table227{\n width:max-content!important;min-width:100%!important;table-layout:auto!important;border-collapse:separate!important;border-spacing:0!important\n}\n#rk218 .tbl218 th,#rk218 .tbl218 td,#rk218 .regionTbl225 th,#rk218 .regionTbl225 td,#rk218 .unique-seq-table227 th,#rk218 .unique-seq-table227 td{\n white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;overflow:visible!important;max-width:none!important\n}\n#rk218 .regionTbl225 th,#rk218 .regionTbl225 td{min-width:170px!important}\n#rk218 .regionTbl225 .sticky225{min-width:48px!important;width:48px!important}\n#rk218 .region-click231{cursor:pointer}\n#rk218 .region-click231:hover{background:#f7fbff}\n#rk218 .jw-results231 tbody tr{cursor:pointer}\n#rk218 .jw-results231 tbody tr:hover{background:#f3f8fd}\n#rk218 .reqrow{grid-template-columns:minmax(180px,1fr) 130px 38px!important}\n@container ne-equipment (max-width:760px){#rk218{padding-left:4px!important;padding-right:4px!important}#rk218 .reqrow{grid-template-columns:minmax(150px,1fr) 100px 36px!important}}\n\n\n#rk218 .detail-controls218{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin:8px 0;padding:8px;border:1px solid #e1e5e8;border-radius:7px;background:#fafbfc}\n#rk218 .detail-controls218>label{font-size:11px;font-weight:700;min-width:120px}\n#rk218 .detail-controls218 .rinput{margin-top:4px}\n#rk218 .detail-table218{width:max-content!important;min-width:100%!important;table-layout:auto!important}\n#rk218 .detail-table218 th,#rk218 .detail-table218 td{white-space:nowrap!important;overflow:visible!important;word-break:normal!important}\n#rk218 .tabs218{position:sticky;top:52px;z-index:20;background:#fff;padding-top:5px}\n#rk218 .tabs218 button{border:1px solid #d8dde3!important;background:#fff!important}\n#rk218 .tabs218 button.on{background:var(--ra)!important;color:#fff!important;border-color:var(--ra)!important}\n\n\n#rk218 .rk237-groups{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin:12px 0}#rk218 .picker237{display:flex;flex-direction:column;gap:6px;padding:9px 11px;border:1px solid #d9dee3;border-radius:8px;background:#fff;min-width:150px}#rk218 .picker237 b{font-size:12px}#rk218 .rk237-total{margin-top:10px;padding:10px 12px;border:1px solid #d9dee3;border-radius:8px;background:#fff}#rk218 .clg1{color:#555}#rk218 .clg2{color:#27823b}#rk218 .clg3,#rk218 .clg4{color:#7b37a6}#rk218 .clg4{font-weight:800}#rk218 .rb-detail233,#rk218 .rb-card233,#rk218 .rk237-groups,#rk218 .picker237,#rk218 .rk237-total{background:#fff!important;color:#202428!important}#rk218 .detail-table218{width:max-content!important;min-width:100%!important;table-layout:auto!important}#rk218 .detail-table218 th,#rk218 .detail-table218 td{white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}\n\n\n#rk218 .chip.on{background:#2f5f9d!important;color:#fff!important;border-color:#234c82!important;box-shadow:0 0 0 2px rgba(47,95,157,.16)!important;font-weight:800!important}\n#rk218 .chip.on::before{content:\"✓ \";font-weight:900}\n#rk218 .tabs218 button.on{background:#2f5f9d!important;color:#fff!important;border-color:#234c82!important;box-shadow:0 0 0 2px rgba(47,95,157,.14)!important}\n#rk218 .unique-pick247{border:1px solid #b8c7da;background:#f4f8fd;border-radius:7px;padding:3px 7px;cursor:pointer;font-weight:800;color:#24588f}\n#rk218 .unique-pick247:hover{background:#e8f2ff;border-color:#7ca3cf}\n#rk218 .unique-special247{margin:8px 0 10px;padding:9px 11px;border:1px solid #d9dee5;border-radius:8px;background:#fafbfd;display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n\n\n#rk218 .rk-initial-special250{margin-top:10px!important}\n#rk218 .rk-initial-special250 .field233{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}\n#rk218 .rk-initial-special-value250{margin-top:9px;padding:10px 12px;border:1px solid #e4b4cf;border-radius:8px;background:#fff7fb;font-size:14px}\n.search-pen270{margin:6px 0}.search-cost270{margin:8px 0 10px}.row-keep{background:#eef8f0!important}\n\n\n#rk218 .search-result-layout275{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,38%);gap:12px;align-items:start}\n#rk218 .search-result-left275{min-width:0}\n#rk218 .search-result-side275{border-left:1px solid #e1e5ea;padding-left:12px;min-width:0}\n#rk218 .search-result-side275 .side-title275{font-size:11px;font-weight:800;color:#33404d;margin:0 0 3px}\n#rk218 .search-result-side275 .side-text275{font-size:11px;color:var(--rm);line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}\n#rk218 .search-result-side275 .side-cost275{margin-top:8px;padding-top:7px;border-top:1px dashed #dfe4ea}\n@container ne-equipment (max-width:760px){#rk218 .search-result-layout275{grid-template-columns:1fr}#rk218 .search-result-side275{border-left:0;border-top:1px solid #e1e5ea;padding-left:0;padding-top:9px}}\n\n\n#rk218 .q-purple226,#rk218 .quality226.q-purple226{color:#6f3f89!important;font-weight:900!important}\n#rk218 .region-prop226,#rk218 .z-region{color:#c02fd6!important;font-weight:900!important}\n#rk218 .tag.region-prop226{border-color:#e1a6ec!important;background:#fff6ff!important;color:#a81fc1!important}\n#rk218 .rk240-current-slots{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}\n#rk218 .rk240-slot{border:1px solid #d8dde3;background:#fff;border-radius:8px;padding:8px 10px;min-width:180px;line-height:1.45}\n#rk218 .rk240-slot b{display:block;margin-bottom:3px}\n#rk218 .rk240-allhint{margin:8px 0;padding:8px 10px;border:1px solid #e0e4e8;border-radius:8px;background:#fafbfc;color:#4c5661}\n\n\n/* Hide duplicate original navigation: host simulator owns four engine tabs. */\n#rk218 .rk218-nav{display:none!important}\n#rk218{max-width:100%!important;width:100%!important;padding:4px 8px!important;box-sizing:border-box!important}\n#rk218 .rk218-top{margin:0 0 8px!important}\n#rk218 .rsel{font-size:14px!important}\n#rk218 button{font-size:14px}\n.ne-document[data-nangman-theme=\"dark\"]{color-scheme:dark}\n.ne-document[data-nangman-theme=\"dark\"]{--rbg:#171c23;--rc:#252c35;--rl:#47515d;--rt:#eef2f5;--rm:#b2bcc6;--ra:#97badc;--ra2:#35485a;background:#171c23!important;color:#eef2f5!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218{background:#171c23!important;color:#eef2f5!important}\n@container ne-equipment (max-width:700px){#rk218{padding:0!important}#rk218 .rsel{min-width:0}}\n\n\n/* Responsive containment for nested v350 detail screens; never clip table data. */\n@container ne-equipment (max-width:760px){\n  .ne-document,.ne-document{width:100%!important;max-width:100%!important;margin:0!important}\n  #rk218,#rk218 #rmain,#rk218 #dtop233,#rk218 #dpanel,#rk218 .rb-detail233,\n  #rk218 .box218,#rk218 .bbody,#rk218 .mini,#rk218 .rb-card233,#rk218 .rk-detail-head233,\n  #rk218 .rk237-total,#rk218 .rk237-groups,#rk218 .picker237,#rk218 .grid218{\n    box-sizing:border-box!important;min-width:0!important;max-width:100%!important\n  }\n  #rk218 #rmain,#rk218 #dtop233,#rk218 #dpanel,#rk218 .rb-detail233{width:100%!important}\n  #rk218 .rk-detail-head233{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;padding:10px!important}\n  #rk218 .rk-detail-head233>*{min-width:0!important;max-width:100%!important}\n  #rk218 .props,#rk218 .rk237-groups,#rk218 .rb-controls233,#rk218 .detail-controls218,\n  #rk218 .search-detail-budget264{min-width:0!important;max-width:100%!important;flex-wrap:wrap!important}\n  #rk218 .props .tag{white-space:normal!important;overflow-wrap:anywhere!important;max-width:100%!important}\n  #rk218 .tabs218{width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}\n  #rk218 .tabs218 button{flex:0 0 auto!important}\n  #rk218 .scroll218,#rk218 .regionScroll225,#rk218 .unique-seq-scroll227,\n  #rk218 .detail-scroll,#rk218 .table-scroll,#rk218 .rrows233,\n  #rk218 .rk237-table-wrap{\n    display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;\n    box-sizing:border-box!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important\n  }\n  #rk218 .scroll218 table,#rk218 .detail-table218{width:max-content!important;min-width:100%!important;table-layout:auto!important}\n  #rk218 .detail-table218 th,#rk218 .detail-table218 td{white-space:nowrap!important}\n  #rk218 .auto339-result,#rk218 .auto346-result,#rk218 .auto346-main,\n  #rk218 .auto345-optionrow,#rk218 .auto345-optionblock{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}\n  #rk218 .auto345-optionrow{display:grid!important;grid-template-columns:minmax(0,1fr)!important}\n  #rk218 .auto339-title{align-items:flex-start!important}\n  #rk218 input,#rk218 select{max-width:100%!important;min-width:0!important;box-sizing:border-box!important}\n}\n@container ne-equipment (max-width:420px){\n  #rk218 .rb-detail233{padding:6px!important}\n  #rk218 .rk-detail-head233{padding:8px!important}\n  #rk218 .rb-controls233 label,#rk218 .detail-controls218 label{max-width:100%!important;min-width:0!important}\n}\n\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218{\n --rbg:#171c23;--rc:#252c35;--rl:#526071;--rt:#edf2f7;--rm:#bbc6d2;--ra:#a9c9e9;--ra2:#34485d;--good:#8bdaad;\n color:var(--rt)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rb-detail233,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rb-card233,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk237-groups,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .picker237,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk237-total,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .detail-controls218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionbar225,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionScroll225,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .tabs218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .grp218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .box218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-special247,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-initial-special-value250,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .search-result-side275,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .enhance-side{\n background:#252c35!important;color:#edf2f7!important;border-color:#526071!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .tbl218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .detail-table218,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .jw-results231{\n color:#edf2f7!important;background:#252c35!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.jw-results231) :is(td,th){\n color:#edf2f7!important;border-color:#526071!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.jw-results231) th{\n background:#303b49!important;color:#edf2f7!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.jw-results231) tbody tr:nth-child(even):not(.search-hit272):not(.row-keep) td{\n background:#29323e!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .search-hit272,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .search-hit272 td{\n background:#264c43!important;color:#eafff4!important;border-color:#508d79!important;font-weight:800!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .search-hit272 :is(b,strong,span,small){\n color:#eafff4!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .row-keep,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .row-keep td{\n background:#284338!important;color:#e0f6e9!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .picker237 b,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.glab,.side-title275,.search-result-side275 .side-title275){\n color:#e3eaf2!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.note218,.mini,.meta,.search-result-side275 .side-text275){\n color:#bbc6d2!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rinput,.rsel,select,input,textarea){\n background:#1b242e!important;color:#f0f4fa!important;border-color:#617184!important;color-scheme:dark;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rinput,.rsel,select,input,textarea)::placeholder{color:#b0bccb!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.chip,.tabs218 button,.unique-pick247){\n background:#344252!important;color:#edf2f7!important;border-color:#64768b!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.chip.on,.tabs218 button.on){\n background:#a9c9e9!important;color:#152332!important;border-color:#bfdaf3!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-pick247:hover,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .region-click231:hover,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .jw-results231 tbody tr:hover{\n background:#34485d!important;color:#f5f9ff!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256{\n background:#354153!important;border-color:#6a778b!important;color:#eef3fa!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-good,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .clg2{color:#9ee9b2!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-best,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .clg3,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .clg4{color:#d8b0fa!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .clg1{color:#c8d1dd!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.q-purple226,.quality226.q-purple226,.region-prop226,.z-region){color:#dfaff5!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .bad218{color:#ffada9!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .good218{color:#9de4b0!important}\n\n\n@container ne-equipment (max-width:760px){\n #rk218 :is(.scroll218,.regionScroll225,.unique-seq-scroll227,.detail-scroll,.table-scroll,.rrows233,.rk237-table-wrap){\n  overflow:visible!important;max-height:none!important;height:auto!important\n }\n #rk218 :is(.scroll218 table,.detail-table218,.regionTbl225,.tbl218,.jw-results231){width:100%!important;min-width:0!important;max-width:100%!important;table-layout:fixed!important}\n #rk218 :is(.scroll218 table,.detail-table218,.regionTbl225,.tbl218,.jw-results231) :is(th,td){\n  white-space:normal!important;overflow-wrap:anywhere!important;min-width:0!important;max-width:100%!important;position:static!important\n }\n #rk218 .tabs218{display:flex!important;flex-wrap:wrap!important;overflow:visible!important}\n #rk218 .tabs218 button{flex:1 1 auto!important;min-width:0!important;white-space:normal!important;min-height:40px}\n #rk218 :is(.reqrow,.auto339-grid,.auto342-cardgrid,.auto343-proprow,.auto346-result,.region-grid223,.unique-grid223,.jw-target223){min-width:0!important;max-width:100%!important;grid-template-columns:minmax(0,1fr)!important}\n #rk218 :is(.rb-controls233,.detail-controls218,.search-detail-budget264,.regionbar225){min-width:0!important;max-width:100%!important;flex-wrap:wrap!important;overflow:visible!important}\n #rk218 :is(.rb-controls233,.detail-controls218,.search-detail-budget264,.regionbar225)>*{min-width:0!important;max-width:100%!important}\n #rk218 :is(button,select,input){max-width:100%!important;min-width:0!important}\n #rk218 :is(button,label,.chip,.tag){white-space:normal!important;overflow-wrap:anywhere}\n #rk218 button{min-height:36px}\n}\n\n\n#rk218 .eq-results-title{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:16px;padding:12px;margin:0;font-weight:750}\n#rk218 .eq-results-title span{font-size:12px;color:var(--rm);font-weight:500}\n#rk218 .eq-pager{display:grid;grid-template-columns:minmax(60px,1fr) minmax(90px,1.4fr) minmax(60px,1fr);gap:8px;align-items:center;padding:12px}\n#rk218 .eq-pager span{text-align:center;font-size:13px;color:var(--rt)}\n#rk218 .eq-pager small{display:block;font-size:11px;color:var(--rm);line-height:1.5}\n#rk218 .save-preset259{grid-column:1/-1}\n@container ne-equipment (max-width:760px){\n #rk218{padding:0 2px 18px!important;font-size:14px}\n #rk218 .box218{margin:8px 0 12px!important;border-radius:12px!important;overflow:visible!important}\n #rk218 .box218>summary{padding:13px 12px!important;font-size:15px!important;line-height:1.4}\n #rk218 .bbody{padding:0 10px 12px!important}\n #rk218 .grp218{border:0!important;padding:6px 0!important;margin:6px 0 12px!important;background:transparent!important}\n #rk218 .glab,#rk218 .reqhead{font-size:13px!important;font-weight:700;margin-bottom:7px}\n #rk218 .chips{gap:6px}\n #rk218 .chips .chip,#rk218 .recipebar .chip{border-radius:7px!important;min-height:38px;padding:7px 10px!important;font-size:13px!important;line-height:1.25}\n #rk218 .recipebar{gap:6px;padding-bottom:8px}\n #rk218 .recipebar .spacer{display:none}\n #rk218 .recipe-card{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px}\n #rk218 .recipe-card .save-preset259{width:100%;min-height:44px;font-size:15px!important}\n #rk218 .reqsec{padding:9px 0!important}\n #rk218 .reqrow.reqcomposer257{display:grid!important;grid-template-columns:minmax(0,1.3fr) minmax(66px,.8fr) 42px!important;gap:5px!important;align-items:stretch}\n #rk218 .reqrow.active257{grid-template-columns:minmax(0,1fr) 42px!important;align-items:center}\n #rk218 .reqrow :is(select,input,button){width:100%!important;min-width:0!important;min-height:40px;font-size:13px!important;padding:6px!important}\n #rk218 .budget{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important}\n #rk218 .budget:has(>label:only-child){grid-template-columns:minmax(0,1fr)!important}\n #rk218 .budget label{min-width:0;font-size:11px!important;overflow-wrap:anywhere}\n #rk218 .budget input{width:100%!important;min-height:42px;font-size:16px!important}\n #rk218 :is(#rgo,#a339go){display:block;width:100%;min-height:46px;margin-top:12px;font-size:15px!important}\n #rk218 .auto339-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px}\n #rk218 .auto339-box{border:0!important;background:transparent!important;padding:0!important;min-width:0}\n #rk218 .auto339-box>b{display:block;font-size:13px!important;margin:0 0 6px}\n #rk218 .auto339-box select{width:100%!important;min-height:42px;font-size:16px!important}\n #rk218 .auto339-row{flex-wrap:wrap!important;gap:6px}\n #rk218 .auto346-base90{display:block;font-size:11px!important}\n #rk218 :is(.auto345-region-picks,.auto345-result-filter,.auto349-sort){display:flex!important;flex-wrap:wrap!important;gap:5px!important}\n #rk218 :is(.auto345-region-picks,.auto345-result-filter,.auto349-sort) button{min-height:38px;font-size:12px!important}\n #rk218 .auto349-filter-head{flex-wrap:wrap!important;gap:8px!important}\n #rk218 :is(.res,.auto339-result){padding:11px!important;border-radius:10px!important;margin:0!important}\n #rk218 .resname,#rk218 .auto339-title b{font-size:16px!important;line-height:1.4}\n #rk218 .meta{font-size:12px!important;line-height:1.5}\n #rk218 .search-result-layout275{display:block!important}\n #rk218 .search-result-side275{margin-top:9px;border-left:0!important;padding:8px 0 0!important;border-top:1px solid var(--rl)!important}\n #rk218 .auto339-title{display:flex!important;flex-wrap:wrap!important;gap:5px}\n #rk218 .auto345-optionrow{display:grid!important;gap:6px}\n #rk218 .auto345-optionblock{min-width:0!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;padding:7px!important}\n #rk218 .auto345-optionblock>strong{flex:1 1 100%;font-size:12px!important}\n #rk218 .auto345-refine-chip{flex:1 1 20%;min-width:0!important;text-align:center}\n #rk218 .auto345-refine-chip b{display:block;font-size:10px!important}\n #rk218 .auto346-costside{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;border:0!important;border-top:1px solid var(--rl)!important;padding:9px 0 0!important}\n #rk218 .auto346-costside .auto346-costtitle{grid-column:1/-1;font-size:12px!important}\n #rk218 .auto346-costside>div:not(.auto346-costtitle){display:flex!important;flex-direction:column;align-items:flex-start!important;min-width:0;gap:3px}\n #rk218 .auto346-costside span{overflow-wrap:anywhere}\n #rk218 .props{display:flex;flex-wrap:wrap;gap:5px}\n #rk218 .props .tag{font-size:12px!important;border-radius:5px!important;margin:0!important;line-height:1.45}\n #rk218 .rk-detail-head233{padding:12px!important;gap:7px!important;border-radius:10px!important}\n #rk218 .rk-detail-head233>div:first-child>b{font-size:18px!important}\n #rk218 .tabs218{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px!important}\n #rk218 .tabs218 button{min-height:44px;font-size:13px!important;padding:5px!important}\n #rk218 .rb-detail233{padding:6px!important}\n #rk218 .mini{padding:10px!important;border-radius:8px}\n #rk218 :is(.rb-controls233,.detail-controls218,.stepbox){gap:7px!important}\n #rk218 :is(.rb-controls233,.detail-controls218,.stepbox) button{min-height:40px}\n #rk218 #oq{min-height:44px;font-size:16px!important}\n #rk218 .ownedlist{grid-template-columns:minmax(0,1fr)!important;gap:7px}\n #rk218 .region-group352{margin:12px 0!important}\n #rk218 .region-group352 h3{font-size:14px!important}\n #rk218 .regionTbl225,#rk218 .regionTbl225 tbody{display:block!important;width:100%!important}\n #rk218 .regionTbl225 thead{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)}\n #rk218 .regionTbl225 tbody tr{display:grid!important;grid-template-columns:minmax(0,1fr)!important;padding:8px!important;gap:4px!important;border:1px solid var(--rl);border-radius:8px;margin:6px 0}\n #rk218 .regionTbl225 tbody td{display:block!important;width:auto!important;min-width:0;text-align:left!important}\n #rk218 .regionTbl225 tbody td.sticky225{font-weight:700;font-size:14px!important}\n #rk218 .regionTbl225 td.region-click231{border-bottom:1px solid var(--rl)!important;padding:8px!important}\n #rk218 .regionTbl225 td.region-click231::before{content:attr(data-route-label)!important;display:block;font-size:12px!important;font-weight:700;color:var(--rm)!important;margin-bottom:5px}\n #rk218 .eq-pager button{min-height:42px;font-size:13px}\n #rk218 [hidden]{display:none!important}\n}\n@container ne-equipment (max-width:360px){#rk218 .reqrow.reqcomposer257{grid-template-columns:minmax(0,1fr) minmax(60px,.65fr) 36px!important}#rk218 .budget{gap:4px!important}}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .eq-pager button{background:var(--rc)!important;color:var(--rt)!important;border-color:var(--rl)!important}\n\n\n.ne-document{--host-bg:#f8f4eb;--host-panel:#fffdf7;--host-card:#fffdf7;--host-text:#231e17;--host-sub:#776e60;--host-border:#d6caba;--host-gold:#9c7941;--host-active:#ad8b4c22;--host-hover:#ad8b4c18;--host-shadow:none;--rbg:#f8f4eb;--rc:#fffdf7;--rl:#d6caba;--rt:#231e17;--rm:#776e60;--ra:#9c7941;--ra2:#e9dfcf;color-scheme:light}\n.ne-document[data-nangman-theme=\"dark\"]{--host-bg:#1d2027;--host-panel:#252830;--host-card:#252830;--host-text:#e9e3d9;--host-sub:#aba59c;--host-border:#44454d;--host-gold:#cca76b;--host-active:#cca76b24;--host-hover:#cca76b14;--host-shadow:none;--rbg:#1d2027;--rc:#252830;--rl:#44454d;--rt:#e9e3d9;--rm:#aba59c;--ra:#cca76b;--ra2:#3e382e;color-scheme:dark}\n.ne-document,.ne-document{margin:0!important;padding:0!important;min-height:0!important;overflow-x:hidden!important;background:var(--host-bg)!important;color:var(--host-text)!important;font-family:system-ui,\"Malgun Gothic\",sans-serif!important}\n.ne-document>.app-container.equip-app,#rk218>.rk218-top,#rk218>.rhome{display:none!important}\n.ne-document #rk218{max-width:100%!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;padding:0 0 24px!important;background:transparent!important;color:var(--host-text)!important;font-family:inherit!important;font-size:14px!important;line-height:1.55!important}\n.ne-document #rk218 #rmain{display:grid;gap:13px;min-width:0}\n.ne-document #rk218 :is(.box218,.rb-detail233,.rb-card233,.mini,.grp218,.picker237,.rk237-total,.recipe-card,.auto339-box,.config-panel,.rk218-jianwang-live,.rk240-slot,.rk240-allhint,.unique-special247,.rb-card,.detail-controls218){background:var(--host-card)!important;color:var(--host-text)!important;border-color:var(--host-border)!important;box-shadow:none!important;border-radius:6px!important}\n.ne-document #rk218 .box218{margin:0!important;overflow:visible!important;border:1px solid var(--host-border)!important}\n.ne-document #rk218 .box218>summary{padding:12px 15px!important;background:var(--host-bg)!important;color:var(--host-text)!important;border-radius:5px!important;font-size:15px!important;font-weight:700!important;cursor:pointer}\n.ne-document #rk218 .bbody{padding:13px!important;background:transparent!important;color:var(--host-text)!important}\n.ne-document #rk218 :is(.mini,.grp218,.rb-card233){padding:12px!important}\n.ne-document #rk218 :is(.glab,.panel-header h2,.rb-detail233 h2,.rk-detail-head233 b,.rk237-total b){color:var(--host-text)!important}\n.ne-document #rk218 :is(.meta,.note218,.side-text275,.side-title275,.cost-hint,.rsel,.rk240-allhint,.rk240-slot small){color:var(--host-sub)!important}\n.ne-document #rk218 :is(.tabs218,.chips){background:transparent!important;color:var(--host-text)!important}\n.ne-document #rk218 .tabs218{position:static!important;top:auto!important;display:flex!important;flex-wrap:wrap!important;overflow:visible!important;gap:4px!important;padding:0 0 7px!important;margin:12px 0!important;border-bottom:1px solid var(--host-border)!important}\n.ne-document #rk218 :is(.tabs218 button,.chip,.rbtn,.btn,.back218,.jh-home-btn,.auto345-region-picks button,.auto345-result-filter button,.auto349-sort button){appearance:none!important;background:transparent!important;color:var(--host-sub)!important;border:1px solid var(--host-border)!important;box-shadow:none!important;border-radius:5px!important;font-size:14px!important;font-weight:600!important;min-height:38px!important;padding:8px 11px!important}\n.ne-document #rk218 :is(.tabs218 button.on,.chip.on,.rbtn.primary,.btn.primary,.auto345-region-picks button.on,.auto345-result-filter button.on,.auto349-sort button.on,button[aria-selected=\"true\"],button[aria-pressed=\"true\"]){background:var(--host-active)!important;background-color:var(--host-active)!important;color:var(--host-text)!important;border-color:var(--host-gold)!important;border-bottom:2px solid var(--host-gold)!important;box-shadow:none!important}\n.ne-document #rk218 :is(.tabs218 button,.chip,.rbtn,.btn,.back218):hover:not(:disabled){background:var(--host-hover)!important;color:var(--host-text)!important}\n.ne-document #rk218 button:disabled{opacity:.42!important;cursor:not-allowed!important}\n.ne-document #rk218 :is(input:not([type=\"checkbox\"]):not([type=\"radio\"]),select,textarea,.rinput,.num218,.rsel){background:var(--host-panel)!important;color:var(--host-text)!important;border:1px solid var(--host-border)!important;border-radius:5px!important;min-height:38px!important;padding:7px 9px!important;font-size:14px!important;max-width:100%!important;opacity:1!important}\n.ne-document #rk218 :is(input,select,textarea):focus-visible{outline:2px solid var(--host-gold)!important;outline-offset:2px!important}\n.ne-document #rk218 :is(input[type=\"checkbox\"],input[type=\"radio\"]){min-height:16px!important;min-width:16px!important;width:16px!important;accent-color:var(--host-gold)!important}\n.ne-document #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.unique-seq-table227){border-color:var(--host-border)!important;color:var(--host-text)!important;font-size:13px!important}\n.ne-document #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.unique-seq-table227) :is(th,td){border-color:var(--host-border)!important;padding:9px 10px!important;line-height:1.5!important;color:var(--host-text)!important}\n.ne-document #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.unique-seq-table227) th{background:var(--host-bg)!important;font-weight:650!important;color:var(--host-sub)!important}\n.ne-document #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.unique-seq-table227) td{background:var(--host-card)!important}\n.ne-document #rk218 :is(.tbl218,.detail-table218,.regionTbl225,.unique-seq-table227) tr:hover td{background:var(--host-hover)!important}\n.ne-document #rk218 :is(.regionTbl225 .sticky225,.unique-seq-table227 .sticky227,.tag,.detail-region277,.unique-pick247,.rk-initial-special-value250,.rk240-allhint,.detail-controls218,.search-result-side275,.search-result-layout275){background:var(--host-panel)!important;color:var(--host-text)!important;border-color:var(--host-border)!important}\n.ne-document #rk218 :is(.scroll218,.regionScroll225,.unique-seq-scroll227){max-width:100%!important;overflow-x:auto!important;scrollbar-color:var(--host-border) transparent}\n.ne-document #rk218 .detail-controls218{display:flex!important;flex-wrap:wrap!important;align-items:flex-end!important;gap:12px!important;padding:12px!important;margin:12px 0!important}\n.ne-document #rk218 .rb-detail233{padding:14px!important}\n.ne-document #rk218 .region-prop226{color:var(--host-gold)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.preview-table,.result-table,.history-table-wrap,.table-wrap,.scroll,.history-table,.preview-card,.config-row,.config-group,.rk237-groups,.search-result-layout275,.search-result-side275,.rb-detail233,.r225q,.regionbar225,.rk-detail-head233){background:var(--host-panel)!important;color:var(--host-text)!important;border-color:var(--host-border)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.r225ext,.r225reg,.r225spec,.rk240-slot,.rk240-slot b,.meta-text,.help-text,.glab,.props,.route,.bbody,.label,.hint,.config-group label,.picker237 b,.rk237-groups b,.search-result-side275 p){color:var(--host-text)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(table,thead,tbody,tr,th,td,pre,code,.sticky225,.sticky227){border-color:var(--host-border)!important;color:var(--host-text)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(pre,code){background:var(--host-bg)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 option{background:#252830!important;color:#e9e3d9!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.back218,.tag,.rk237-total,.picker237,.rb-detail233,.mini,.grp218){background:var(--host-panel)!important;color:var(--host-text)!important}\n@container ne-equipment (max-width:700px){.ne-document #rk218 .bbody{padding:9px!important}.ne-document #rk218 .rb-detail233{padding:9px!important}.ne-document #rk218 .tabs218 button{padding:7px 9px!important}.ne-document #rk218 .detail-controls218{padding:8px!important}}\n\n\n/* Dark-mode legibility guard against remaining hardcoded light-only source rules. */\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(p,span,b,strong,small,label,li,summary,h1,h2,h3,h4,td,th,.props,.meta,.route,.tag,.cost-hint,.note218,.glab,.r225ext,.r225reg,.r225spec,.search-result-side275,.panel-header,.panel-header *,.rb-detail233,.rb-detail233 *,.mini,.mini *,.grp218,.grp218 *){\n color:var(--host-text)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.meta,.note218,.meta-text,.side-text275,.rsel,small,.cost-hint){color:var(--host-sub)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.clg1,.q-white,.q-white226){color:var(--host-text)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.clg2,.q-green,.q-green226){color:#80c78a!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.clg3,.clg4,.q-purple,.q-purple226,.quality226.q-purple226){color:#cba5e3!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.region-prop226,.z-region){color:var(--host-gold)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.row-keep,.row-keep td,.search-hit272,.search-hit272 td,.rk-initial-special-value250){background:var(--host-active)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 ::placeholder{color:var(--host-sub)!important;opacity:.9!important}\n\n\n/* Automated equipment simulator: neutral base cards, readable colored metadata.\n   These rules deliberately cover the nested result/filter/grade classes which\n   the original v3.50 page hardcodes for a white background. */\n.ne-document #rk218 :is(.auto339-box,.auto339-result,.auto346-result,.auto345-filter-wrap,.auto345-refine-chip,.auto345-refine-chip.total,.auto339-progress,.auto346-main,.auto346-side,.auto346-region-summary,.auto345-filter-head,.auto345-optionblock,.auto339-props,.auto339-refine,.auto339-title,.auto339-grid,.auto345-optionrow){\n color:var(--host-text)!important;\n border-color:var(--host-border)!important;\n}\n.ne-document #rk218 :is(.auto339-box,.auto339-result,.auto346-result,.auto345-filter-wrap){background:var(--host-card)!important;border:1px solid var(--host-border)!important;box-shadow:none!important}\n.ne-document #rk218 :is(.auto345-filter-wrap,.auto345-refine-chip,.auto345-refine-chip.total){background:var(--host-panel)!important}\n.ne-document #rk218 .auto339-progress,.ne-document #rk218 .auto346-region-summary{color:var(--host-sub)!important}\n.ne-document #rk218 .auto339-result:hover{background:var(--host-hover)!important;border-color:var(--host-gold)!important}\n.ne-document #rk218 :is(.auto345-region-picks button,.auto345-result-filter button,.auto349-sort button,.auto345-filter-wrap button){\n background:var(--host-panel)!important;\n border:1px solid var(--host-border)!important;\n border-radius:5px!important;\n color:var(--host-text)!important;\n font-size:13px!important;\n min-height:38px!important;\n padding:7px 11px!important;\n box-shadow:none!important;\n}\n.ne-document #rk218 :is(.auto345-region-picks button.on,.auto345-result-filter button.on,.auto349-sort button.on,.auto345-region-picks .all.on,.auto345-result-filter .all.on,.auto345-filter-wrap button[aria-pressed=\"true\"]){\n background:var(--host-active)!important;\n border:1px solid var(--host-gold)!important;\n border-bottom:2px solid var(--host-gold)!important;\n color:var(--host-text)!important;\n box-shadow:none!important;\n font-weight:750!important;\n}\n.ne-document #rk218 :is(.auto345-region-picks button,.auto345-result-filter button,.auto349-sort button):hover:not(:disabled){color:var(--host-text)!important;background:var(--host-hover)!important}\n.ne-document #rk218 .auto345-refine-chip b{color:var(--host-sub)!important}\n.ne-document #rk218 .auto345-purple-note{background:#f2e5f8!important;color:#73358b!important;border:1px solid #b78dcf!important}\n.ne-document #rk218 .auto339-region{background:#f5e7f7!important;color:#85349b!important;border:1px solid #cc9fd9!important}\n.ne-document #rk218 .auto339-material{background:#fbf0db!important;color:#82550a!important;border:1px solid #dbc08a!important}\n.ne-document #rk218 .auto339-mang{background:#e4f3ec!important;color:#206449!important;border:1px solid #98cbb3!important}\n.ne-document #rk218 .rk-grade256{background:var(--gback)!important;color:var(--gc)!important;border:1px solid var(--gb)!important}\n.ne-document #rk218 .rk-grade256 :is(b,small){color:inherit!important}\n.ne-document #rk218 .rk-grade256.is-white{--gc:#626b75;--gback:#f4f5f6;--gb:#cfd4da}\n.ne-document #rk218 .rk-grade256.is-green{--gc:#27814f;--gback:#edf9f1;--gb:#9fd5b3}\n.ne-document #rk218 .rk-grade256.is-blue{--gc:#246ba8;--gback:#edf6ff;--gb:#9bc7ed}\n.ne-document #rk218 .rk-grade256.is-purple{--gc:#8b42b8;--gback:#f7ecff;--gb:#cda6e6}\n.ne-document #rk218 .rk-grade256.is-red{--gc:#c9382f;--gback:#fff0ef;--gb:#efaaa5}\n.ne-document #rk218 .rk-grade256.is-gold{--gc:#9a6a00;--gback:#fff7dc;--gb:#e3c875}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto339-box,.auto339-result,.auto346-result,.auto345-filter-wrap,.auto345-optionblock,.auto345-optionrow,.auto345-filter-head,.auto339-title,.auto339-props,.auto339-refine,.auto346-side,.auto346-main,.auto339-row,.auto339-grid,.auto349-filter-head,.auto345-refine-chip,.auto345-refine-chip.total){color:var(--host-text)!important;border-color:var(--host-border)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto339-box,.auto339-result,.auto346-result,.auto345-filter-wrap,.auto345-refine-chip,.auto345-refine-chip.total){background:var(--host-panel)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto339-region,.auto339-material,.auto339-mang,.auto345-purple-note,.rk-grade256,.auto345-refine-chip) :is(b,strong,small,span){color:inherit!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto339-region{background:#412845!important;color:#efc2f5!important;border-color:#9563aa!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto339-material{background:#473922!important;color:#f6dc9d!important;border-color:#a98b52!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto339-mang{background:#234437!important;color:#a5ebc9!important;border-color:#568e72!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto345-purple-note{background:#422846!important;color:#edc4fa!important;border-color:#9965b1!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-white{--gc:#e4e3df;--gback:#41454c;--gb:#727680}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-green{--gc:#a5e8b8;--gback:#204632;--gb:#548868}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-blue{--gc:#a9d7fa;--gback:#26465e;--gb:#5a8da9}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-purple{--gc:#e5b9ff;--gback:#4a285f;--gb:#9968bd}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-red{--gc:#ffb6ad;--gback:#552a2b;--gb:#ad6660}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-gold{--gc:#f7df9c;--gback:#514020;--gb:#b39957}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto339-region,.auto339-material,.auto339-mang,.auto345-purple-note,.rk-grade256) :is(b,strong,small,span){color:inherit!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto339-result:hover{background:var(--host-hover)!important;border-color:var(--host-gold)!important}\n\n\n/* Earlier automatic simulation revisions still produce these result widgets. */\n.ne-document #rk218 :is(.auto342-slot,.auto342-total,.auto343-refine-inline span,.auto343-refine-inline .total,.auto346-region-summary,.auto346-base90,.auto346-costtitle){\n background:var(--host-panel)!important;\n color:var(--host-text)!important;\n border-color:var(--host-border)!important\n}\n.ne-document #rk218 :is(.auto342-slot b,.auto343-refine-inline b){color:var(--host-sub)!important}\n.ne-document #rk218 .auto346-base90{border:1px solid var(--host-gold)!important;background:var(--host-active)!important;color:var(--host-text)!important}\n.ne-document #rk218 .auto346-costtitle{font-weight:800!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto342-slot,.auto342-total,.auto343-refine-inline span,.auto343-refine-inline .total,.auto346-region-summary,.auto346-costtitle){background:var(--host-panel)!important;color:var(--host-text)!important;border-color:var(--host-border)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto342-slot b,.auto343-refine-inline b){color:var(--host-sub)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .auto346-base90{background:var(--host-active)!important;color:var(--host-text)!important;border:1px solid var(--host-gold)!important}\n\n\n/* Equipment detail's original in-frame navigation mirrors the shared header.\n   Keep functional colors independent, preserve paper/ink legibility. */\n.ne-document #rk218 #dtabs.tabs218{\n display:grid!important;\n grid-template-columns:repeat(4,minmax(0,1fr))!important;\n align-items:stretch!important;\n gap:9px!important;\n margin:12px 0 17px!important;\n padding:0!important;\n border-bottom:0!important;\n}\n.ne-document #rk218 #dtabs.tabs218 button.chip{\n min-width:0!important;\n width:100%!important;\n min-height:56px!important;\n padding:12px 9px!important;\n border:1px solid var(--detail-border)!important;\n border-left:4px solid var(--detail-border)!important;\n background:var(--detail-bg)!important;\n color:var(--detail-text)!important;\n font-size:15px!important;\n font-weight:750!important;\n border-radius:7px!important;\n box-shadow:none!important\n}\n.ne-document #rk218 #dtabs button.chip:nth-child(1){--detail-border:#927b62;--detail-bg:#eee6d8;--detail-text:#584631}\n.ne-document #rk218 #dtabs button.chip:nth-child(2){--detail-border:#6688ad;--detail-bg:#e9f0f8;--detail-text:#294f7a}\n.ne-document #rk218 #dtabs button.chip:nth-child(3){--detail-border:#a37abd;--detail-bg:#f2eaf7;--detail-text:#70428d}\n.ne-document #rk218 #dtabs button.chip:nth-child(4){--detail-border:#b58a49;--detail-bg:#f7efdf;--detail-text:#76531f}\n.ne-document #rk218 #dtabs button.chip.on{\n outline:2px solid var(--detail-border)!important;\n outline-offset:1px!important;\n box-shadow:0 3px 10px #20170c12!important;\n background:var(--detail-bg)!important;\n color:var(--detail-text)!important;\n border-color:var(--detail-border)!important\n}\n.ne-document #rk218 #dtabs button.chip:hover:not(:disabled){filter:brightness(.98)!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #dtabs button.chip:nth-child(1){--detail-border:#b8a58e;--detail-bg:#373229;--detail-text:#f0e4d1}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #dtabs button.chip:nth-child(2){--detail-border:#7eaddd;--detail-bg:#26384a;--detail-text:#d2e9ff}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #dtabs button.chip:nth-child(3){--detail-border:#c8a0e5;--detail-bg:#3a2c46;--detail-text:#f2daff}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #dtabs button.chip:nth-child(4){--detail-border:#d8b679;--detail-bg:#403526;--detail-text:#ffebc5}\n@container ne-equipment (max-width:680px){.ne-document #rk218 #dtabs.tabs218{grid-template-columns:repeat(2,minmax(0,1fr))!important}.ne-document #rk218 #dtabs button.chip{min-height:50px!important}}\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #rmain :is(.res.unique218,.unique218,.ownedlist>.res,.resname){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important;box-shadow:none!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .res.unique218{\n display:block!important;border:1px solid var(--host-border)!important;\n border-radius:7px!important;padding:12px!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .res.unique218:hover{\n background:#303640!important;border-color:var(--host-gold)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .res.unique218 :is(.resname,.meta,.quality226){\n color:var(--host-text)!important;background:transparent!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.unique-seq-table227,.unique-seq-table227 thead,.unique-seq-table227 tbody,\n.unique-seq-table227 tr,.unique-seq-table227 th,.unique-seq-table227 td){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-seq-table227 th{\n background:var(--host-bg)!important;color:var(--host-text)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-seq-table227 tr:hover td{\n background:#303640!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-pick247{\n background:#343b46!important;border:1px solid #797d85!important;\n color:#f3eadc!important;min-height:34px!important;padding:6px 12px!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .unique-pick247:hover{\n background:#51442f!important;border-color:var(--host-gold)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.unique-seq-scroll227,.unique-special247,.region-prop226){\n border-color:var(--host-border)!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .region-prop226{\n color:#e3b8fa!important;background:transparent!important\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .q-orange226{\n color:#f4c26c!important\n}\n.ne-document[data-nangman-theme=\"light\"] #rk218 .res.unique218{\n background:var(--host-card)!important;color:var(--host-text)!important;\n border:1px solid var(--host-border)!important;padding:12px!important;border-radius:7px!important\n}\n.ne-document[data-nangman-theme=\"light\"] #rk218 .unique-pick247{\n color:var(--host-text)!important;background:var(--host-bg)!important;\n border:1px solid var(--host-border)!important\n}\n\n@container ne-equipment (max-width:760px){\n  .ne-document #rk218,.ne-document #rk218 #rmain,.ne-document #rk218 #dtop233,.ne-document #rk218 #dpanel,\n  .ne-document #rk218 .rb-detail233,.ne-document #rk218 .rk-detail-head233,.ne-document #rk218 .box218,\n  .ne-document #rk218 .bbody,.ne-document #rk218 .mini,.ne-document #rk218 .rk237-total{\n    box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important\n  }\n  .ne-document #rk218 .rk-detail-head233{display:grid!important;grid-template-columns:minmax(0,1fr)!important}\n  .ne-document #rk218 .rk-detail-head233>*{min-width:0!important;max-width:100%!important}\n  .ne-document #rk218 :is(.scroll218,.regionScroll225,.unique-seq-scroll227,.detail-scroll,.table-scroll,.rrows233){\n    display:block!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;\n    min-width:0!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;\n  }\n  .ne-document #rk218 .scroll218 :is(table,.detail-table218){\n    width:max-content!important;min-width:100%!important;table-layout:auto!important\n  }\n  .ne-document #rk218 .detail-table218 :is(th,td){white-space:nowrap!important}\n  .ne-document #rk218 .auto345-optionrow{display:grid!important;grid-template-columns:minmax(0,1fr)!important}\n  .ne-document #rk218 .auto345-optionblock,.ne-document #rk218 .auto346-main{min-width:0!important;max-width:100%!important}\n  .ne-document #rk218 .tabs218{width:100%!important;max-width:100%!important;min-width:0!important}\n  .ne-document #rk218 .props{display:flex!important;flex-wrap:wrap!important;min-width:0!important}\n  .ne-document #rk218 .props .tag{max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important}\n  .ne-document #rk218 input,.ne-document #rk218 select{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}\n}\n\n.ne-document[data-nangman-theme=\"dark\"]{\n --host-bg:#20242b;--host-panel:#282c33;--host-card:#282c33;\n --host-text:#e2ded6;--host-sub:#b5ada4;--host-border:#626873;\n --host-gold:#c5a777;--host-hover:#343a44;--host-active:#c5a77726;\n color-scheme:dark;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.regionbar225,.region-group352,.regionScroll225,.region-grid223,.region-route223,#eseq,#regionDetail231){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionScroll225{\n border:1px solid var(--host-border)!important;border-radius:8px!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.regionTbl225,.regionTbl225 thead,.regionTbl225 tbody,.regionTbl225 tfoot,.regionTbl225 tr){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 :is(th,td),\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 :is(th.sticky225,td.sticky225){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-bottom:1px solid var(--host-border)!important;\n border-right:1px solid #535965!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 thead :is(th,th.sticky225){\n background:#353a44!important;color:var(--host-text)!important;\n border-bottom:2px solid #727987!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 tbody tr:nth-child(even) :is(td,td.sticky225){\n background:#30353e!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 tbody tr:hover :is(td,td.sticky225){\n background:#3b414c!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 :is(.r225q,.r225ext,.r225reg,.r225spec,small),\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionbar225 :is(label,.note218){\n color:var(--host-text)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 .r225reg.none{\n color:var(--host-sub)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.r239-label,.rk240-allhint,.region-group352 .note218){\n background:#333842!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.regionbar225 select,.regionbar225 option,.regionbar225 input){\n background:#282c33!important;color:var(--host-text)!important;\n border:1px solid #727986!important;color-scheme:dark;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 #regionDetail231 :is(.box218,.rb-detail233,.rb-card233,.mini,.grp218,.rk240-slot){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n border-color:var(--host-border)!important;\n}\n\n@container ne-equipment (max-width:760px){\n .ne-document,.ne-document{width:100%!important;max-width:100%!important;}\n .ne-document #rk218,.ne-document #rk218 #rmain,.ne-document #rk218 .box218,\n .ne-document #rk218 .bbody,.ne-document #rk218 .rb-detail233,\n .ne-document #rk218 .region-group352,.ne-document #rk218 .regionbar225,\n .ne-document #rk218 .equip-card-list{\n  min-width:0!important;max-width:100%!important;box-sizing:border-box!important;\n }\n .ne-document #rk218 .regionbar225{display:flex!important;flex-wrap:wrap!important;gap:8px!important;}\n .ne-document #rk218 .regionbar225 label{min-width:0!important;max-width:100%!important;flex-wrap:wrap!important;}\n .ne-document #rk218 .regionbar225 select{max-width:100%!important;min-width:0!important;}\n .ne-document #rk218 :is(.regionScroll225,.unique-seq-scroll227,.scroll218,.detail-scroll,\n .rk237-table-wrap,.table-wrap,.result-table-wrap,.history-table-wrap){\n  display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;\n  overflow-x:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;\n }\n .ne-document #rk218 :is(.regionTbl225,.unique-seq-table227,.detail-table218){\n  width:max-content!important;min-width:100%!important;table-layout:auto!important;\n }\n .ne-document #rk218 .regionTbl225 :is(th,td){white-space:nowrap!important;}\n .ne-document #rk218 .tabs218{flex-wrap:nowrap!important;overflow-x:auto!important;\n  overflow-y:hidden!important;max-width:100%!important;-webkit-overflow-scrolling:touch;}\n .ne-document #rk218 .tabs218 button{flex:0 0 auto!important;}\n .ne-document #rk218 .equip-card-list{grid-template-columns:minmax(0,1fr)!important;}\n .ne-document #rk218 :is(.grid218,.region-grid223,.unique-grid223,.search-result-layout275,\n .rk237-groups,.auto346-main){grid-template-columns:minmax(0,1fr)!important;}\n .ne-document #rk218 :is(.auto339-result,.auto342-slot,.auto345-optionblock,\n .rb-card233,.recipe-card,.rk-detail-head233){min-width:0!important;max-width:100%!important;}\n .ne-document #rk218 :is(input,select,textarea,button){max-width:100%!important;}\n}\n@container ne-equipment (max-width:420px){\n .ne-document #rk218 .bbody{padding:8px!important;}\n .ne-document #rk218 :is(.box218,.rb-detail233,.mini,.grp218){padding-left:8px!important;padding-right:8px!important;}\n .ne-document #rk218 .regionbar225{padding:8px!important;}\n}\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .box218,.box218>summary,.bbody,.rb-card233,.rb-controls233,.rb-detail233,\n .rk-detail-head233,.rk240-slot,.rk240-allhint,.regionbar225,.region-group352,\n .regionScroll225,.unique-special247,.search-result-layout275,.search-result-side275,\n .recipe-card,.auto339-result,.auto345-optionblock,.auto346-main,.ownedlist,\n .equip-pick-card,.equip-pick-title,.equip-pick-meta,.equip-pick-options,\n .detail-controls218,.picker237,.rk237-total,.region-route223\n){\n color:var(--host-text)!important;border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .box218,.rb-detail233,.rb-card233,.rk240-slot,.region-group352,\n .regionScroll225,.unique-special247,.recipe-card,.equip-pick-card\n){\n background:var(--host-panel)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .box218,.rb-detail233,.rb-card233,.rk240-slot,.region-group352,\n .regionScroll225,.unique-special247,.equip-pick-card\n) :is(h1,h2,h3,h4,h5,h6,label,summary,small,p,th,td,strong){\n color:var(--host-text)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .regionbar225,.region-group352,.regionScroll225,.auto339-result,\n .auto345-optionblock,.equip-pick-card,.rb-detail233\n) :is(input:not([type=checkbox]),select,option,optgroup,textarea){\n background:var(--host-panel)!important;color:var(--host-text)!important;\n color-scheme:dark;border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .regionTbl225,.detail-table218,.tbl218,.unique-seq-table227\n) :is(th,td){\n color:var(--host-text)!important;border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .chip,.rbtn,.tabs218 button,.rb-equip-nav button,.equip-pick-card,.auto345-refine-chip\n):not(.on):not(.active):not(.primary){\n color:var(--host-text)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .meta,.note218,.cost-hint,.equip-pick-meta,.r225reg.none,.side-text275\n){\n color:var(--host-sub)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .q-purple226,.q-purple,.clg4,.grade-4\n){color:#d2afea!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .q-green226,.q-green,.clg2,.grade-2\n){color:#83d39b!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .q-blue226,.q-blue,.clg3,.grade-3\n){color:#91c7f0!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(\n .q-orange226,.grade-5,.region-prop226,.z-region\n){color:#e7ba84!important}\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-white{--gc:#e1e5eb;--gback:#3c4652;--gb:#8693a2}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-green{--gc:#a8f1bf;--gback:#204b36;--gb:#529d73}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-blue{--gc:#b0ddff;--gback:#254d70;--gb:#649cc7}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-purple{--gc:#ebc9ff;--gback:#4b3267;--gb:#a677d0}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-red{--gc:#ffc5c2;--gback:#633237;--gb:#cb7779}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256.is-gold{--gc:#ffe6a5;--gback:#5b4722;--gb:#ba9555}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rk-grade-row256,.rb-detail233,.rk237-total,.search-hit272,.row-keep,.auto339-result,.auto346-result) .rk-grade256,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256{\n display:inline-flex!important;align-items:center!important;gap:4px!important;\n background:var(--gback)!important;background-color:var(--gback)!important;\n color:var(--gc)!important;border:1px solid var(--gb)!important;\n border-radius:999px!important;padding:3px 8px!important;\n opacity:1!important;box-shadow:none!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rb-detail233,.rk237-total,.search-hit272,.row-keep,.rk-grade-row256,.auto339-result,.auto346-result) .rk-grade256 :is(b,small,strong,span),\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256 :is(b,small,strong,span){\n color:var(--gc)!important;opacity:1!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .rk-grade256 small{font-weight:650!important}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.auto339-region,.auto339-material,.auto339-mang,.auto345-purple-note) :is(b,strong,span,small){\n color:inherit!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rk237-total,.picker237,.detail-controls218,.search-result-side275,.rb-detail233) :is(.rinput,select,input){\n background:var(--host-panel)!important;color:var(--host-text)!important;border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.rk237-total,.picker237,.detail-controls218,.search-result-side275) :is(.glab,.note218,.meta,.side-text275){\n color:var(--host-sub)!important;\n}\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-group260,.pity-variant260,.group-result258,.res,.result-card,.city-result258,.city-list258,.search-result-layout275,.search-result-side275){\n color:var(--host-text)!important;border-color:var(--host-border)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-group260,.pity-variant260,.group-result258,.res,.result-card,.city-result258){\n background:#292f39!important;background-color:#292f39!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .pity-group260{\n background:#373226!important;border:1px solid #9b8151!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .pity-group260 :is(.reshead,.resname,.meta,.props){\n color:#f4e8cf!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .pity-variant260{\n background:#292f39!important;border:1px solid #647183!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .pity-variant260 :is(.resname,.props,.meta){\n color:#e9edf5!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .city-result258{\n background:#303a46!important;color:#edf3fb!important;border:1px solid #60758d!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .city-result258 :is(b,.meta,.region-prop226){\n color:#f1e0b8!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .city-result258:is(:hover,.on,:focus-visible){\n background:#425369!important;color:#fff!important;border-color:#d5b781!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-badge239,.seed-tag.lucky,.tag.ok){\n display:inline-flex!important;align-items:center!important;\n background:#594521!important;background-color:#594521!important;\n color:#ffe9b6!important;border:1px solid #bf9a54!important;\n opacity:1!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-badge239,.seed-tag.lucky,.tag.ok) :is(b,span,small,strong){\n color:#ffe9b6!important;\n}\n/* \"1천장\", \"2천장\" etc are sticky row headers in regional crafting tables. */\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.regionTbl225,.unique-seq-table227) :is(td.sticky225,th.sticky225,td.sticky227,th.sticky227){\n background:#384152!important;background-color:#384152!important;\n color:#f3e5c6!important;border:1px solid #707f92!important;font-weight:800!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 tbody tr:nth-child(even) td.sticky225{\n background:#414a5a!important;color:#f3e5c6!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 tbody tr:hover td.sticky225{\n background:#4b596a!important;color:#fff2d5!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 :is(.r239-head,.r239-label,.r239-cell,.r239-line){\n color:var(--host-text)!important;border-color:#687585!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 .r239-label{\n background:#3e4856!important;color:#e7eef7!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .regionTbl225 .r239-empty{\n color:#bbc6d4!important;\n}\n/* Rarity / quality labels: vivid backgrounds and readable foregrounds. */\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .quality226{\n display:inline-flex!important;align-items:center!important;\n padding:2px 7px!important;border-radius:5px!important;\n font-weight:800!important;opacity:1!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.quality226.q-white226,.quality226.q-white){\n background:#414955!important;color:#edf1f6!important;border:1px solid #8694a5!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.quality226.q-green226,.quality226.q-green){\n background:#204b37!important;color:#acf1c0!important;border:1px solid #5c9c76!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.quality226.q-blue226,.quality226.q-blue){\n background:#244a6c!important;color:#b5dfff!important;border:1px solid #6598c3!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.quality226.q-purple226,.quality226.q-purple){\n background:#4c3369!important;color:#efd0ff!important;border:1px solid #ad81d2!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .quality226.q-orange226{\n background:#634126!important;color:#ffe2ad!important;border:1px solid #d49c5d!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 .quality226.q-red226{\n background:#642e35!important;color:#ffc7c7!important;border:1px solid #c87e86!important;\n}\n/* All action buttons, including dynamically generated pity filters. */\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(button,.chip,.rbtn,.btn,.unique-pick247,.city-result258):not(.on):not(.active):not(.primary):not([aria-pressed=\"true\"]):not([aria-selected=\"true\"]){\n color:#edf1f6!important;border-color:#728093!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(button,.chip,.rbtn,.btn,.unique-pick247):is(.on,.active,.primary,[aria-pressed=\"true\"],[aria-selected=\"true\"]){\n background:#514630!important;color:#ffe8b2!important;border-color:#d2ad68!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(button,.chip,.rbtn,.btn,.unique-pick247):focus-visible{\n outline:2px solid #f0c880!important;outline-offset:2px!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-group260,.pity-variant260,.group-result258,.region-group352) :is(.note218,.meta,.side-text275){\n color:#c7cbd2!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 :is(.pity-group260,.pity-variant260,.group-result258,.region-group352) :is(input,select,textarea,option){\n background:#252d37!important;color:#f0f3f7!important;border-color:#778397!important;\n}\n\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272 > td,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272:hover > td,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.row-keep,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.row-keep > td,\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.row-keep:hover > td{\n background:#294b43!important;background-color:#294b43!important;\n color:#f1fff6!important;border-color:#668d7f!important;\n opacity:1!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272 > td :is(b,strong,span,small),\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.row-keep > td :is(b,strong,span,small){\n color:#f1fff6!important;opacity:1!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272 .rk-grade256{\n background:var(--gback)!important;border-color:var(--gb)!important;color:var(--gc)!important;\n}\n.ne-document[data-nangman-theme=\"dark\"] #rk218 tr.search-hit272 .rk-grade256 :is(b,small,strong,span){\n color:var(--gc)!important;\n}\n\n:host{display:block;min-width:0;max-width:100%;width:100%;container-type:inline-size;container-name:ne-equipment}\n:host([hidden]),.ne-document [hidden]{display:none!important}\n.ne-document{min-width:0;max-width:100%;background:transparent!important;overflow:visible!important}\n.ne-document *{box-sizing:border-box}\n.ne-document>.app-container.equip-app,.ne-document #rk218>.rk218-top{display:none!important}\n@container ne-equipment (max-width:760px){\n .ne-document #rk218 :is(.regionScroll225,.unique-seq-scroll227,.scroll218,.detail-scroll,.rk237-table-wrap,.table-wrap,.result-table-wrap,.history-table-wrap){overflow:visible!important;max-height:none!important}\n .ne-document #rk218 :is(.regionTbl225,.unique-seq-table227,.detail-table218){width:100%!important;min-width:0!important;table-layout:fixed!important}\n .ne-document #rk218 :is(.regionTbl225,.unique-seq-table227,.detail-table218) :is(th,td){white-space:normal!important;overflow-wrap:anywhere!important;padding:6px 4px!important}\n .ne-document #rk218 .tabs218{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;overflow:visible!important}\n .ne-document #rk218 .tabs218 button{min-width:0!important;white-space:normal!important;min-height:42px!important}\n}\n</style><div class=\"ne-document\" data-nangman-theme=\"light\"><div class=\"app-container equip-app\">\n<section aria-label=\"세이브 정보\" class=\"archive-summary\">\n<div class=\"archive-summary-info\">\n<div class=\"archive-summary-item\">\n<span>세이브 상태</span>\n<strong id=\"saveStatus\">불러오지 않음</strong>\n</div>\n<div class=\"archive-summary-item\">\n<span>주인공</span>\n<strong id=\"archiveMainRole\">—</strong>\n</div>\n</div>\n<div class=\"archive-summary-actions\">\n<button class=\"btn btn-archive-action\" id=\"btnExportTable\" type=\"button\">테이블 내보내기</button>\n<button aria-live=\"polite\" class=\"btn btn-archive-action\" id=\"btnResetWebsite\" type=\"button\">웹 페이지 초기화</button>\n</div>\n</section>\n<section class=\"config-panel\">\n<div class=\"tab-bar\" id=\"tabBar\">\n<button class=\"tab-btn active\" data-tab=\"make\" type=\"button\">제작</button>\n<button class=\"tab-btn\" data-tab=\"enhance\" type=\"button\">정련</button>\n<button class=\"tab-btn\" data-tab=\"strong\" type=\"button\">촉련</button>\n<button class=\"tab-btn\" data-tab=\"jianwang\" type=\"button\">검왕각 보검</button>\n<button class=\"tab-btn\" data-tab=\"drop\" type=\"button\">드랍/RNG</button></div>\n</section>\n<nav aria-label=\"장비 기능\" class=\"rb-equip-nav\" id=\"rbEquipNav\">\n<button class=\"active\" data-rb-view=\"make\" type=\"button\">제작</button>\n<button data-rb-view=\"bag\" type=\"button\">보유 장비</button>\n<button data-rb-view=\"refine\" type=\"button\">정련</button>\n<button data-rb-view=\"strong\" type=\"button\">촉련</button>\n<button data-rb-view=\"special\" type=\"button\">특수부가·망정</button>\n<button data-rb-view=\"jianwang\" type=\"button\">검왕각</button>\n<button data-rb-view=\"drop\" type=\"button\">다음 드랍</button>\n</nav>\n<div class=\"rb-equip-caption\">save.json 장비를 공통으로 사용합니다. 제작 결과는 가상가방에 추가한 뒤 정련·촉련·특수부가에서 바로 이어서 선택할 수 있습니다.</div>\n<div class=\"jh-shell\" id=\"jhEquipmentShell\">\n<div class=\"jh-view\" id=\"jhHome\">\n<div class=\"jh-home-grid\">\n<button class=\"jh-home-btn\" data-jh-view=\"bag\"><strong>가방 장비</strong><span>캐릭터를 고른 뒤 현재 착용 장비만 불러옵니다.</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"make\"><strong>지역 제작 목록</strong><span>90급 제작과 영호아대 제작 시퀀스</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"refine\"><strong>정련</strong><span>90급은 자동 승련 후 정련</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"strong\"><strong>촉련</strong><span>선택 장비의 촉련 시퀀스</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"special\"><strong>특수부가 · 망정</strong><span>선택 장비의 특수부가 시퀀스</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"jianwang\"><strong>검왕각 붉은 보검</strong><span>5707~5717 전용 경로</span></button>\n<button class=\"jh-home-btn\" data-jh-view=\"drop\"><strong>드랍템</strong><span>다음 드랍 아이템/옵션 확인</span></button>\n</div>\n</div>\n<div class=\"jh-view\" hidden=\"\" id=\"jhBagView\">\n<div class=\"jh-toolbar\"><button class=\"jh-back\" data-jh-back=\"\">← 장비</button><div class=\"jh-title\">가방 장비</div></div>\n<div class=\"jh-subtabs\">\n<button class=\"active\" data-bag-mode=\"wear\">캐릭터 착용 장비</button>\n<button data-bag-mode=\"crafted\">제작 장비</button>\n</div>\n<div id=\"jhBagContent\"></div>\n<div id=\"jhBagDetail\"></div>\n</div>\n</div>\n<section class=\"tab-panel\" id=\"panelMake\"><div class=\"jh-toolbar\"><button class=\"jh-back\" onclick=\"jhRenderHome()\">← 장비</button><div class=\"jh-title\">지역 제작 목록</div></div>\n<section class=\"config-panel\">\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>제작 NPC</label>\n<select id=\"npcSelect\"></select>\n</div>\n<div class=\"config-group\">\n<label>예측 횟수</label>\n<input id=\"previewCount\" max=\"5000\" min=\"1\" type=\"number\" value=\"20\"/>\n</div>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>제작 장비 / 도면</label>\n<input autocomplete=\"off\" id=\"paperFilter\" placeholder=\"장비명 또는 도면명 검색\" type=\"search\"/>\n<select id=\"paperSelect\"></select>\n</div>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>특수재료</label>\n<select id=\"specialSelect\"><option value=\"0\">특수재료 사용 안 함</option><option value=\"2000\">라피스톤</option><option value=\"2001\">흑옥정</option><option value=\"2002\">칠성암</option><option value=\"2005\">혈정</option><option value=\"2020\">운철</option><option value=\"2021\">용골</option><option value=\"2024\">블러디</option><option value=\"2025\">선천석</option></select>\n</div>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>제작 장비 표시명</label>\n<input autocomplete=\"off\" id=\"makeDefaultMark\" maxlength=\"40\" placeholder=\"예: 관통용 / 후보1\" type=\"text\"/>\n</div>\n</div>\n<div class=\"cost-hint\" id=\"costHint\">실행 시 소모 : 도면 「흰색호추도양」×1, 곤오석×150, 은량 약 72500 (안내만)</div>\n<div class=\"lucky-hint\" id=\"luckyHint\">압축 파일 피드를 가져오지 못했습니다.</div>\n<div class=\"cost-hint\" id=\"craftedBagHint\">제작 추진 후 장비는 아날로그 흰색팩에 들어가 승련/정련/단련에 선택</div>\n</section>\n<section class=\"action-panel\">\n<div class=\"action-buttons\">\n<button class=\"btn btn-wash-gold\" id=\"btnPreview\" type=\"button\">제작 예측</button>\n<button class=\"btn btn-wash\" id=\"btnMakeOnce\" type=\"button\">선택 결과까지 제작하여 가상가방에 추가</button>\n</div>\n</section>\n<section class=\"config-panel\">\n<div class=\"panel-header\">\n<h2>특수재료 부가 · 망정</h2>\n<span class=\"meta-text\">현재 장비 seed로 특수재료 재부가/망정 결과를 계산합니다.</span>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>대상 장비</label>\n<select id=\"specialAttachEquipSelect\"></select>\n</div>\n<div class=\"config-group\">\n<label>예측 횟수</label>\n<input id=\"specialAttachCount\" max=\"200\" min=\"1\" type=\"number\" value=\"20\"/>\n</div>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>특수재료</label>\n<select id=\"specialAttachMaterialSelect\"></select>\n</div>\n</div>\n<div class=\"config-row equip-filter-row\">\n<div class=\"config-group\">\n<label>장비 출처</label>\n<select id=\"specialSourceFilter\">\n<option selected=\"\" value=\"all\">전체</option>\n<option value=\"equipped\">보유/착용 장비만</option>\n<option value=\"crafted\">제작 장비만</option>\n</select>\n</div>\n<div class=\"config-group grow\">\n<label>장비 필터</label>\n<input autocomplete=\"off\" id=\"specialTextFilter\" placeholder=\"이름 / 표시 / 품질 / 부위\" type=\"search\"/>\n</div>\n</div>\n<div class=\"cost-hint\" id=\"specialAttachHint\">보유 장비 또는 제작 장비를 선택해 특수부가/망정 시퀀스를 확인하세요.</div>\n<div class=\"action-buttons\">\n<button class=\"btn btn-wash-custom\" id=\"btnSpecialAttachPreview\" type=\"button\">망정 테이블 계산</button>\n</div>\n</section>\n<section class=\"manual-panel\" id=\"craftedBagPanel\">\n<div class=\"panel-header\">\n<h2>제작 장비 가상가방</h2>\n<span class=\"meta-text\">제작 장비 표시명을 수정할 수 있고 예측표에서 원하는 결과까지 바로 적용할 수 있습니다.</span>\n</div>\n<div class=\"crafted-bag-list empty\" id=\"craftedBagList\">아직 시뮬레이션 제작 장비가 없습니다.</div>\n</section>\n</section>\n<section class=\"tab-panel\" hidden=\"\" id=\"panelEnhance\"><div class=\"jh-toolbar\"><button class=\"jh-back\" onclick=\"jhRenderHome()\">← 장비</button><div class=\"jh-title\">정련</div></div>\n<section class=\"config-panel\">\n<div class=\"panel-header\">\n<h2>정련</h2>\n<span class=\"meta-text\">90급 장비는 선택 즉시 내부에서 100급으로 자동 승련한 뒤 정련합니다.</span>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group\">\n<label>장비 출처</label>\n<select id=\"enhanceSourceFilter\">\n<option selected=\"\" value=\"all\">전체</option>\n<option value=\"equipped\">보유·착용 장비</option>\n<option value=\"crafted\">제작 장비</option>\n</select>\n</div>\n<div class=\"config-group grow\">\n<label>장비 검색</label>\n<input autocomplete=\"off\" id=\"enhanceTextFilter\" placeholder=\"장비명 / 부위 / 품질 / 옵션\" type=\"search\"/>\n</div>\n</div>\n<div class=\"equip-card-list\" id=\"refineEquipCards\"></div>\n<input id=\"refineSelectedKey\" type=\"hidden\" value=\"\"/>\n<div class=\"small\" id=\"autoAscendNotice\" style=\"margin-top:8px\"></div>\n<div class=\"enhance-equip-summary\" id=\"enhanceEquipSummary\"></div>\n</section>\n<section class=\"enhance-side refine-controls-only\">\n<section class=\"config-panel\">\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>정련 가능 장비</label>\n<select id=\"xilianEquipSelect\"></select>\n</div>\n<div class=\"config-group\">\n<label>예측 횟수</label>\n<input id=\"xilianCount\" max=\"1000\" min=\"1\" type=\"number\" value=\"20\">\n</input></div>\n</div>\n<div class=\"config-row equip-filter-row\">\n<div class=\"config-group\">\n<label>출처</label>\n<select id=\"xilianSourceFilter\">\n<option value=\"all\">전체</option>\n<option selected=\"\" value=\"equipped\">보유·착용 장비</option>\n<option value=\"crafted\">제작 장비만</option>\n</select>\n</div>\n<div class=\"config-group grow\">\n<label>검색</label>\n<input autocomplete=\"off\" id=\"xilianTextFilter\" placeholder=\"이름/ 태그/ 품질\" type=\"search\">\n</input></div>\n</div>\n<div class=\"cost-hint\" id=\"xilianHint\">100레벨 녹색/파란색/자색 장비만 정련할 수 있습니다. 90레벨 장비는 먼저 승련하세요.</div>\n</section>\n<section class=\"action-panel\">\n<div class=\"action-buttons\">\n<button class=\"btn btn-wash-gold\" id=\"btnXilianPreview\" type=\"button\">정련 예측</button>\n</div>\n</section>\n<section class=\"manual-panel\" id=\"xilianPlanPanel\">\n<div class=\"panel-header\">\n<h2>보존 계획</h2>\n<span class=\"meta-text\">보존할 결과를 체크하세요. 결과를 수락하면 옵션이 교체되고 다음 보존 비용이 증가합니다.</span>\n</div>\n<div class=\"manual-result empty\" id=\"xilianPlanSummary\">정련 예측 후 보존할 결과를 체크하면 총 소모량과 최종 옵션을 확인할 수 있습니다.</div>\n</section>\n</section>\n</section>\n<section class=\"tab-panel\" hidden=\"\" id=\"panelStrong\"><div class=\"jh-toolbar\"><button class=\"jh-back\" onclick=\"jhRenderHome()\">← 장비</button><div class=\"jh-title\">촉련</div></div>\n<section class=\"config-panel\">\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>촉련 가능 장비</label>\n<select id=\"strongEquipSelect\"></select>\n</div>\n<div class=\"config-group\">\n<label>예측 길이</label>\n<input id=\"strongCount\" max=\"5000\" min=\"5\" type=\"number\" value=\"60\"/>\n</div>\n</div>\n<div class=\"config-row equip-filter-row\">\n<div class=\"config-group\">\n<label>출처</label>\n<select id=\"strongSourceFilter\">\n<option value=\"all\">전체</option>\n<option selected=\"\" value=\"equipped\">보유·착용 장비</option>\n<option value=\"crafted\">제작 장비만</option>\n</select>\n</div>\n<div class=\"config-group grow\">\n<label>검색</label>\n<input autocomplete=\"off\" id=\"strongTextFilter\" placeholder=\"이름/ 태그/ 부위\" type=\"search\"/>\n</div>\n</div>\n<div class=\"config-row\" style=\"margin-top:0.65rem\">\n<div class=\"config-group\">\n<label>찾기 방식</label>\n<select id=\"strongFindMode\">\n<option selected value=\"quality\">품질 기준</option>\n<option value=\"percent\">목표 촉련도 %</option>\n</select>\n</div>\n<div class=\"config-group\">\n<label>목표 촉련 단계</label>\n<select id=\"strongTargetLevel\"></select>\n</div>\n<div class=\"config-group\">\n<label>최저 허용 등급</label>\n<select id=\"strongMinGrade\">\n<option value=\"4\">완벽</option>\n<option selected=\"\" value=\"3\">우수 이상 (올우수 78%)</option>\n<option value=\"2\">양호 이상 (올양호 67.5%)</option>\n<option value=\"1\">보통 이상 (올보통 57.5%)</option>\n</select>\n</div>\n<div class=\"config-group\" id=\"strongTargetPctGroup\" hidden>\n<label>목표 최종 촉련도</label>\n<input id=\"strongTargetPct\" min=\"0\" max=\"100\" step=\"0.5\" type=\"number\" value=\"78\"/>\n</div>\n\n</div>\n<div id=\"strongHint\"></div>\n</section>\n<section class=\"action-panel\">\n<div class=\"action-buttons\">\n<button class=\"btn btn-wash-gold\" id=\"btnStrongPreview\" type=\"button\">촉련 예측</button>\n<button class=\"btn btn-wash\" id=\"btnStrongShowMin\" type=\"button\">최소 소모 경로</button>\n<button class=\"btn btn-wash\" id=\"btnStrongShowBest\" type=\"button\">최대 수치 경로</button>\n</div>\n</section>\n<div class=\"advice-grid\" id=\"strongAdvice\"></div>\n</section>\n<section class=\"tab-panel\" hidden=\"\" id=\"panelJianwang\"><div class=\"jh-toolbar\"><button class=\"jh-back\" onclick=\"jhRenderHome()\">← 장비</button><div class=\"jh-title\">검왕각 붉은 보검</div></div>\n<section class=\"config-panel jianwang-panel\">\n<div class=\"panel-header\">\n<h2>검왕각 붉은 보검 · 시퀀스</h2>\n<span class=\"meta-text\">보유 보검 또는 RedSeed를 기준으로 검배 성장 경로를 계산합니다.</span>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group grow\">\n<label>검배 / 보검 시작점</label>\n<select id=\"jianwangEquipSelect\"></select>\n</div>\n<div class=\"config-group\">\n<label>진행 단계</label>\n<select id=\"jianwangActionSelect\"></select>\n</div>\n</div>\n<div class=\"config-row\">\n<div class=\"config-group\" id=\"jianwangKeepGroup\">\n<label>기존 부옵션 유지</label>\n<select id=\"jianwangKeepSelect\"></select>\n</div>\n<div class=\"config-group\" id=\"jianwangCountGroup\">\n<label>예측 횟수</label>\n<input id=\"jianwangCount\" max=\"5000\" min=\"1\" type=\"number\" value=\"1\"/>\n</div>\n</div>\n<div class=\"config-row\" id=\"jianwangMaterialGroup\">\n<div class=\"config-group grow\">\n<label>이미 주입된 재료(게임 상태에 맞게 선택)</label>\n<select id=\"jianwangMaterialSelect\"></select>\n</div>\n</div>\n<div class=\"cost-hint\" id=\"jianwangHint\">세이브를 불러오면 보유 검왕각 보검을 우선 사용하고, 없으면 RedSeeds[5707]로 검배를 계산합니다.</div>\n<div aria-label=\"검왕각 보검 규칙 요약\" class=\"jianwang-rule-grid\">\n<div><strong>시작 범위</strong><span>주인공·동료·이탈 동료·가방·창고의 ID 5707~5717. 보유품이 없으면 가상 검배를 사용할 수 있습니다.</span></div>\n<div><strong>성장 / 재주조</strong><span>현재 보검 상태에서 이어서 계산합니다. 옵션 보존은 RNG 진행 순서를 바꾸지 않습니다.</span></div>\n<div><strong>쇄검 순환</strong><span>현재 검이 90레벨 미만이면 선택한 90레벨 경로까지 성장시킨 뒤 쇄검합니다. 100레벨 신병은 바로 쇄검 순환으로 들어갑니다.</span></div>\n</div>\n<div class=\"config-row\" style=\"margin-top:0.75rem\">\n<div class=\"config-group\">\n<label> + 예측 횟수</label>\n<input id=\"jianwangCycleCount\" max=\"5000\" min=\"1\" type=\"number\" value=\"5\"/>\n</div>\n<div class=\"config-group\">\n<label>90레벨 경로</label>\n<select id=\"jianwangCycleRouteSelect\"></select>\n</div>\n<div class=\"config-group grow\">\n<label>순환 예측</label>\n<div class=\"cost-hint\" id=\"jianwangCycleHint\">검배 또는 보검을 선택하면 새 검마다 한 페이지씩 이후 순환을 보여줍니다.</div>\n</div>\n</div>\n<div class=\"action-buttons\" style=\"margin-top:0.75rem\">\n<button class=\"btn btn-wash-gold\" disabled=\"\" id=\"btnJianwangCyclePreview\" type=\"button\">쇄검 예측</button>\n</div>\n</section>\n<section class=\"action-panel\">\n<div class=\"action-buttons\">\n<button class=\"btn btn-wash-gold\" id=\"btnJianwangPreview\" type=\"button\">진행 단계</button>\n<button class=\"btn btn-wash\" id=\"btnJianwangApply\" type=\"button\">1회 적용(웹 내부)</button>\n</div>\n</section>\n</section>\n<section class=\"tab-panel\" hidden=\"\" id=\"panelDrop\"><div class=\"jh-toolbar\"><button class=\"jh-back\" onclick=\"jhRenderHome()\">← 장비</button><div class=\"jh-title\">다음 장비 드랍</div></div><section class=\"config-panel\"><div class=\"panel-header\"><h2>다음 장비 드랍 테이블</h2><span class=\"meta-text\">장비 · 등급 · 옵션 결과 전용</span></div><div class=\"cost-hint\" id=\"dropHint\"><b>raw seed 표시는 제거했습니다.</b> 현재 버전에는 save의 aidrop RNG를 실제 드랍 장비 ID/등급/옵션으로 변환하는 클라이언트 드랍 테이블이 아직 연결되지 않아 임의 결과를 표시하지 않습니다.</div></section><section class=\"history-panel\"><div class=\"panel-header\"><h2>예측 결과</h2><span class=\"meta-text\" id=\"dropMeta\">실제 드랍 매핑 엔진 필요</span></div><div class=\"table-wrap\"><table class=\"preview-table\"><thead><tr><th>#</th><th>장비</th><th>등급</th><th>기본 옵션</th><th>추가 옵션</th></tr></thead><tbody id=\"dropSeedBody\"><tr><td class=\"empty-row\" colspan=\"5\">클라이언트의 aidrop → 장비 생성 규칙을 연결한 뒤 여기에 실제 다음 결과만 표시합니다.</td></tr></tbody></table></div></section></section><section class=\"history-panel\">\n<div class=\"panel-header\">\n<h2>예측 결과</h2>\n<span class=\"meta-text\" id=\"previewMeta\"></span>\n</div>\n<div aria-live=\"polite\" class=\"make-advance-notice\" hidden=\"\" id=\"makeAdvanceNotice\" role=\"status\"></div>\n<div class=\"filter-bar\" hidden=\"\" id=\"makeFilterBar\">\n<label>품질 <select id=\"makeFilterColor\">\n<option value=\"\">전체</option>\n<option value=\"1\">흰색</option>\n<option value=\"2\">녹색</option>\n<option value=\"3\">파란색</option>\n<option value=\"4\">자색</option>\n</select>\n</label>\n<label>종자 <select id=\"makeFilterSeed\">\n<option value=\"\">전체</option>\n<option value=\"normal\">보통</option>\n<option value=\"lucky\">행운</option>\n<option value=\"pity\">천장</option>\n</select>\n</label>\n<label>표제어 <select id=\"makeFilterProp\">\n<option value=\"\">전체</option>\n</select>\n</label>\n<span class=\"meta-text\" id=\"makeFilterMeta\"></span>\n</div>\n<div class=\"filter-bar\" hidden=\"\" id=\"xilianFilterBar\">\n<label>슬롯 위치 <select id=\"xilianFilterSlot\">\n<option value=\"\">전체</option>\n<option value=\"1\">슬롯 1</option>\n<option value=\"2\">슬롯 2</option>\n<option value=\"3\">슬롯 3</option>\n</select>\n</label>\n<label>속성 <select id=\"xilianFilterProp\">\n<option value=\"\">전체</option>\n</select>\n</label>\n<span class=\"meta-text\" id=\"xilianFilterMeta\"></span>\n</div>\n<div class=\"table-wrap\">\n<table class=\"preview-table\" id=\"previewTable\">\n<thead id=\"previewHead\"></thead>\n<tbody id=\"previewBody\">\n<tr><td class=\"empty-row\">save.json을 불러온 뒤 기능을 선택해 예측하세요.</td></tr>\n</tbody>\n</table>\n</div>\n<div class=\"pager-bar\" hidden=\"\" id=\"previewPager\">\n<button class=\"btn btn-reset\" id=\"btnPreviewPrev\" type=\"button\">이전</button>\n<span class=\"meta-text\" id=\"previewPagerInfo\">—</span>\n<button class=\"btn btn-reset\" id=\"btnPreviewNext\" type=\"button\">다음</button>\n<label class=\"pager-size\" id=\"previewPageSizeWrap\">페이지당 <select id=\"previewPageSize\">\n<option selected=\"\" value=\"20\">20</option>\n<option value=\"50\">50</option>\n<option value=\"100\">100</option>\n</select>\n</label>\n</div>\n</section>\n<section class=\"history-panel\">\n<div class=\"panel-header\">\n<h2>작업 기록</h2>\n<button class=\"btn btn-reset\" id=\"btnClearLog\" type=\"button\">기록 지우기</button>\n</div>\n<div class=\"make-log\" id=\"makeLog\"></div>\n<div class=\"pager-bar\" hidden=\"\" id=\"logPager\">\n<button class=\"btn btn-reset\" id=\"btnLogPrev\" type=\"button\">이전</button>\n<span class=\"meta-text\" id=\"logPagerInfo\">—</span>\n<button class=\"btn btn-reset\" id=\"btnLogNext\" type=\"button\">다음</button>\n</div>\n</section>\n<footer class=\"app-footer\">\n<p>출처 <a href=\"https://wiki.biligame.com/yanyu/\" rel=\"noopener\" target=\"_blank\">연우강호 Wiki</a></p>\n</footer>\n</div></div>";
 const wrapper=shadow.querySelector('.ne-document'),realWindow=globalThis.window,realDocument=globalThis.document;
 const document={getElementById:id=>shadow.getElementById(id),querySelector:s=>shadow.querySelector(s),querySelectorAll:s=>shadow.querySelectorAll(s),createElement:t=>realDocument.createElement(t),createTreeWalker:(...args)=>realDocument.createTreeWalker(...args),body:wrapper,documentElement:wrapper,readyState:'complete',addEventListener:(...args)=>wrapper.addEventListener(...args)};
 let generation=0,disposed=false;
 const window={alert:msg=>realWindow.alert(msg),get localStorage(){return realWindow.localStorage},get scrollY(){return realWindow.scrollY},scrollTo:(...args)=>realWindow.scrollTo(...args)};
 window.parent=window;window.top=window;
 const alert=msg=>window.alert(msg);
 
/* equip_data.js */
var EQUIP_DATA = {"equipment":{"4000":{"id":4000,"name":"송목장갑","type":1,"lv":1,"weapon_color":0,"price":10,"equ_next":0,"base":{"atk":40,"hit":96},"exts":{"def_add":[8,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[5,100],"def_ign":[0.01,50],"dmg_off":[0.01,10],"renxing":[10,30]}},"4001":{"id":4001,"name":"적동장갑","type":1,"lv":10,"weapon_color":0,"price":120,"equ_next":0,"base":{"atk":68,"hit":100},"exts":{"def_add":[12,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[10,100],"def_ign":[0.01,50],"dmg_off":[0.01,10],"renxing":[20,30]}},"4002":{"id":4002,"name":"청동장갑","type":1,"lv":20,"weapon_color":0,"price":260,"equ_next":0,"base":{"atk":120,"hit":160},"exts":{"def_add":[24,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[16,100],"def_ign":[0.01,50],"dmg_off":[0.01,10],"renxing":[30,30]}},"4003":{"id":4003,"name":"흑철장갑","type":1,"lv":30,"weapon_color":0,"price":400,"equ_next":0,"base":{"atk":186,"hit":250},"exts":{"def_add":[36,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[25,100],"def_ign":[0.01,50],"dmg_off":[0.01,10],"renxing":[40,30]}},"4004":{"id":4004,"name":"정강장갑","type":1,"lv":40,"weapon_color":0,"price":650,"equ_next":0,"base":{"atk":260,"hit":380},"exts":{"def_add":[50,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[38,100],"def_ign":[0.01,50],"dmg_off":[0.01,10],"renxing":[50,30]}},"4005":{"id":4005,"name":"낭아장갑","type":1,"lv":50,"weapon_color":0,"price":1220,"equ_next":0,"base":{"atk":350,"hit":485},"exts":{"def_add":[68,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[48,100],"def_ign":[0.02,50],"dmg_off":[0.01,10],"renxing":[65,30],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4006":{"id":4006,"name":"천균장갑","type":1,"lv":60,"weapon_color":0,"price":2340,"equ_next":0,"base":{"atk":450,"hit":564},"exts":{"def_add":[90,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[56,100],"def_ign":[0.02,50],"dmg_off":[0.01,10],"renxing":[80,30],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4007":{"id":4007,"name":"비홍장갑","type":1,"lv":70,"weapon_color":0,"price":3670,"equ_next":0,"base":{"atk":580,"hit":685},"exts":{"def_add":[120,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[66,100],"parry_add":[68,100],"def_ign":[0.02,50],"dmg_off":[0.01,10],"renxing":[95,30],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4008":{"id":4008,"name":"파천장갑","type":1,"lv":80,"weapon_color":0,"price":5460,"equ_next":0,"base":{"atk":685,"hit":810},"exts":{"def_add":[150,100],"hp_add":[258,100],"speed_add":[68,100],"dodge_add":[86,100],"parry_add":[81,100],"def_ign":[0.03,50],"dmg_off":[0.01,10],"renxing":[105,30],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4009":{"id":4009,"name":"수라장갑","type":1,"lv":90,"weapon_color":0,"price":7980,"equ_next":4022,"base":{"atk":815,"hit":920},"exts":{"def_add":[214,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[100,100],"def_ign":[0.03,50],"mp_f":[3,5],"dmg_off":[0.01,10],"renxing":[120,30],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4011":{"id":4011,"name":"쇄석 장갑","type":1,"lv":10,"weapon_color":0,"price":100,"equ_next":0,"base":{"atk":75,"hit":125},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[10,100]}},"4012":{"id":4012,"name":"혼허 장갑","type":1,"lv":40,"weapon_color":0,"price":670,"equ_next":0,"base":{"atk":280,"hit":450},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[38,100]}},"4013":{"id":4013,"name":"낭아장갑","type":1,"lv":50,"weapon_color":0,"price":1260,"equ_next":0,"base":{"atk":380,"hit":500},"exts":{"hp_add":[120,10],"hp_back":[50,10],"renxing":[100,10]}},"4014":{"id":4014,"name":"유잠 장갑","type":1,"lv":60,"weapon_color":0,"price":2280,"equ_next":0,"base":{"atk":520,"hit":600},"exts":{"hp_add":[200,100],"parry_add":[48,100],"dmg_off":[0.01,50]}},"4015":{"id":4015,"name":"천균장갑","type":1,"lv":60,"weapon_color":0,"price":2420,"equ_next":0,"base":{"atk":500,"hit":590},"exts":{"hp_add":[160,10],"parry_add":[60,10],"unarmed_add":[0.05,10]}},"4016":{"id":4016,"name":"축용","type":1,"lv":80,"weapon_color":0,"price":5460,"equ_next":0,"base":{"atk":750,"hit":860},"exts":{"parry_add":[80,100],"def_ign":[0.05,50],"dmg_off":[0.01,50]}},"4017":{"id":4017,"name":"거원벽개","type":1,"lv":50,"weapon_color":0,"price":2340,"equ_next":0,"base":{"atk":400,"hit":520},"exts":{"def_add":[66,100],"unarmed_add":[0.06,100],"renxing":[80,100]}},"4018":{"id":4018,"name":"귀조","type":1,"lv":80,"weapon_color":0,"price":5460,"equ_next":0,"base":{"atk":770,"hit":865},"exts":{"speed_add":[68,100],"unarmed_add":[0.06,100],"blood":[0.03,100]}},"4019":{"id":4019,"name":"파군장갑","type":1,"lv":90,"weapon_color":0,"price":7560,"equ_next":4023,"base":{"atk":800,"hit":1150},"exts":{"def_add":[212,100],"hp_add":[325,100],"speed_add":[86,100],"dodge_add":[99,100],"parry_add":[105,100],"def_ign":[0.04,70],"mp_f":[4,5],"dmg_off":[0.01,10],"renxing":[150,30],"po_parry":[0.02,15],"po_dodge":[0.03,25]}},"4020":{"id":4020,"name":"한월 장갑","type":1,"lv":90,"weapon_color":0,"price":7640,"equ_next":4024,"base":{"atk":830,"hit":1050},"exts":{"def_add":[245,100],"hp_add":[360,100],"speed_add":[88,100],"dodge_add":[120,100],"parry_add":[140,100],"def_ign":[0.03,40],"mp_f":[4,5],"dmg_off":[0.01,10],"renxing":[150,30],"po_parry":[0.03,25],"po_dodge":[0.02,15]}},"4021":{"id":4021,"name":"염화","type":1,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":890,"hit":1120},"exts":{"def_ign":[0.04,100],"unarmed_add":[0.04,50],"po_dodge":[0.04,10]}},"4022":{"id":4022,"name":"수라장갑","type":1,"lv":100,"weapon_color":0,"price":20430,"equ_next":0,"base":{"atk":980,"hit":1120,"neijin":55},"exts":{"def_add":[214,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[100,100],"def_ign":[0.03,50],"mp_f":[3,5],"dmg_off":[0.01,10],"renxing":[120,30],"po_parry":[0.02,10],"po_dodge":[0.02,10],"neij":[110,15]}},"4023":{"id":4023,"name":"파군장갑","type":1,"lv":100,"weapon_color":0,"price":20430,"equ_next":0,"base":{"atk":960,"hit":1400,"neijin":55},"exts":{"def_add":[212,100],"hp_add":[325,100],"speed_add":[86,100],"dodge_add":[99,100],"parry_add":[105,100],"def_ign":[0.04,70],"mp_f":[4,5],"dmg_off":[0.01,10],"renxing":[150,30],"po_parry":[0.02,15],"po_dodge":[0.03,25],"neij":[110,15]}},"4024":{"id":4024,"name":"한월 장갑","type":1,"lv":100,"weapon_color":0,"price":20430,"equ_next":0,"base":{"atk":1000,"hit":1280,"neijin":55},"exts":{"def_add":[245,100],"hp_add":[360,100],"speed_add":[88,100],"dodge_add":[120,100],"parry_add":[140,100],"def_ign":[0.03,40],"mp_f":[4,5],"dmg_off":[0.01,10],"renxing":[150,30],"po_parry":[0.03,25],"po_dodge":[0.02,15],"neij":[110,15]}},"4025":{"id":4025,"name":"혈마","type":1,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1100,"hit":1200,"neijin":206},"exts":{"blood":[0.07,50],"po_parry":[0.04,25]}},"4026":{"id":4026,"name":"벽린인조","type":1,"lv":100,"weapon_color":0,"price":21000,"equ_next":0,"base":{"atk":1080,"hit":1220,"neijin":204},"exts":{"unarmed_add":[0.05,100],"po_dodge":[0.04,10],"neij":[125,15]}},"4200":{"id":4200,"name":"송목검","type":3,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":42,"hit":80},"exts":{"def_add":[6,100],"hp_add":[11,100],"speed_add":[10,100],"dodge_add":[4,100],"parry_add":[4,100],"def_ign":[0.01,50]}},"4201":{"id":4201,"name":"적동단검","type":3,"lv":10,"weapon_color":0,"price":120,"equ_next":0,"base":{"atk":72,"hit":84},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[10,100],"dodge_add":[6,100],"parry_add":[8,100],"def_ign":[0.01,50]}},"4202":{"id":4202,"name":"청동검","type":3,"lv":20,"weapon_color":0,"price":270,"equ_next":0,"base":{"atk":125,"hit":135},"exts":{"def_add":[18,100],"hp_add":[35,100],"speed_add":[15,100],"dodge_add":[13,100],"parry_add":[13,100],"def_ign":[0.01,50]}},"4203":{"id":4203,"name":"생철검","type":3,"lv":30,"weapon_color":0,"price":420,"equ_next":0,"base":{"atk":200,"hit":210},"exts":{"def_add":[28,100],"hp_add":[57,100],"speed_add":[25,100],"dodge_add":[20,100],"parry_add":[21,100],"def_ign":[0.01,50]}},"4204":{"id":4204,"name":"강철검","type":3,"lv":40,"weapon_color":0,"price":680,"equ_next":0,"base":{"atk":280,"hit":315},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[36,100],"dodge_add":[29,100],"parry_add":[31,100],"def_ign":[0.01,50]}},"4205":{"id":4205,"name":"백단검","type":3,"lv":50,"weapon_color":0,"price":1280,"equ_next":0,"base":{"atk":360,"hit":400},"exts":{"def_add":[55,100],"hp_add":[116,100],"speed_add":[45,100],"dodge_add":[39,100],"parry_add":[40,100],"def_ign":[0.02,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4206":{"id":4206,"name":"송문검","type":3,"lv":60,"weapon_color":0,"price":2460,"equ_next":0,"base":{"atk":475,"hit":470},"exts":{"def_add":[72,100],"hp_add":[157,100],"speed_add":[56,100],"dodge_add":[51,100],"parry_add":[47,100],"def_ign":[0.02,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4207":{"id":4207,"name":"청상검","type":3,"lv":70,"weapon_color":0,"price":3860,"equ_next":0,"base":{"atk":600,"hit":575},"exts":{"def_add":[93,100],"hp_add":[206,100],"speed_add":[64,100],"dodge_add":[66,100],"parry_add":[57,100],"def_ign":[0.02,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4208":{"id":4208,"name":"관석검","type":3,"lv":80,"weapon_color":0,"price":5740,"equ_next":0,"base":{"atk":720,"hit":680},"exts":{"def_add":[120,100],"hp_add":[258,100],"speed_add":[75,100],"dodge_add":[86,100],"parry_add":[68,100],"def_ign":[0.03,50],"mp_f":[5,5],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4209":{"id":4209,"name":"지수검","type":3,"lv":90,"weapon_color":0,"price":8400,"equ_next":4224,"base":{"atk":850,"hit":840},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[96,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.03,50],"mp_f":[5,5],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4211":{"id":4211,"name":"화동검","type":3,"lv":10,"weapon_color":0,"price":100,"equ_next":0,"base":{"atk":90,"hit":100},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[10,100],"dodge_add":[6,100],"parry_add":[8,100]}},"4212":{"id":4212,"name":"종영검","type":3,"lv":40,"weapon_color":0,"price":670,"equ_next":0,"base":{"atk":300,"hit":350},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[40,100],"dodge_add":[29,100],"parry_add":[31,100]}},"4213":{"id":4213,"name":"운간검","type":3,"lv":50,"weapon_color":0,"price":3000,"equ_next":0,"base":{"atk":380,"hit":420},"exts":{"def_add":[113,100],"hp_add":[136,100],"speed_add":[56,100],"dodge_add":[49,100],"parry_add":[48,100]}},"4214":{"id":4214,"name":"백단검","type":3,"lv":50,"weapon_color":0,"price":1260,"equ_next":0,"base":{"atk":390,"hit":420},"exts":{"speed_add":[56,10],"dodge_add":[30,10],"mp_f":[5,10]}},"4215":{"id":4215,"name":"완화검","type":3,"lv":0,"weapon_color":0,"price":0,"equ_next":0,"base":{},"exts":{}},"4216":{"id":4216,"name":"백녹검","type":3,"lv":60,"weapon_color":0,"price":2700,"equ_next":0,"base":{"atk":560,"hit":525},"exts":{"speed_add":[60,100],"dodge_add":[50,100],"def_ign":[0.05,50]}},"4217":{"id":4217,"name":"벽옥피리","type":3,"lv":80,"weapon_color":0,"price":5600,"equ_next":0,"base":{"atk":700,"hit":720},"exts":{"parry_add":[72,100],"def_ign":[0.05,50]}},"4218":{"id":4218,"name":"송문검","type":3,"lv":60,"weapon_color":0,"price":2600,"equ_next":0,"base":{"atk":525,"hit":495},"exts":{"def_add":[75,10],"def_ign":[0.03,50],"sword_add":[0.05,10]}},"4219":{"id":4219,"name":"영우검","type":3,"lv":50,"weapon_color":0,"price":1280,"equ_next":0,"base":{"atk":410,"hit":430},"exts":{"dodge_add":[44,100],"parry_add":[42,100]}},"4220":{"id":4220,"name":"손풍검","type":3,"lv":90,"weapon_color":0,"price":8200,"equ_next":4225,"base":{"atk":840,"hit":880},"exts":{"def_add":[145,100],"hp_add":[320,100],"speed_add":[105,100],"dodge_add":[104,100],"parry_add":[82,100],"def_ign":[0.03,50],"mp_f":[6,5],"po_parry":[0.02,15],"po_dodge":[0.03,25]}},"4221":{"id":4221,"name":"만인중검","type":3,"lv":90,"weapon_color":0,"price":8460,"equ_next":4226,"base":{"atk":885,"hit":820},"exts":{"def_add":[148,100],"hp_add":[330,100],"speed_add":[97,100],"dodge_add":[106,100],"parry_add":[90,100],"def_ign":[0.03,50],"mp_f":[5,5],"po_parry":[0.03,25],"po_dodge":[0.02,15]}},"4222":{"id":4222,"name":"흑용","type":3,"lv":90,"weapon_color":0,"price":8200,"equ_next":0,"base":{"atk":920,"hit":980},"exts":{"def_ign":[0.05,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4223":{"id":4223,"name":"월란","type":3,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":960,"hit":920},"exts":{"def_ign":[0.04,50],"sword_add":[0.05,10],"mp_f":[6,5]}},"4224":{"id":4224,"name":"지수검","type":3,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1010,"hit":1120,"neijin":55},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[96,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.03,50],"mp_f":[5,5],"po_parry":[0.02,10],"po_dodge":[0.02,10],"neij":[110,15]}},"4225":{"id":4225,"name":"손풍검","type":3,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1000,"hit":1175,"neijin":55},"exts":{"def_add":[145,100],"hp_add":[320,100],"speed_add":[105,100],"dodge_add":[104,100],"parry_add":[82,100],"def_ign":[0.03,50],"mp_f":[6,5],"po_parry":[0.02,15],"po_dodge":[0.03,25],"neij":[110,15]}},"4226":{"id":4226,"name":"만인중검","type":3,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1050,"hit":1090,"neijin":55},"exts":{"def_add":[148,100],"hp_add":[330,100],"speed_add":[97,100],"dodge_add":[106,100],"parry_add":[90,100],"def_ign":[0.03,50],"mp_f":[5,5],"po_parry":[0.03,25],"po_dodge":[0.02,15],"neij":[110,15]}},"4227":{"id":4227,"name":"춘추","type":3,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1020,"hit":1210,"neijin":200},"exts":{"def_ign":[0.08,50],"mp_f":[10,5],"po_parry":[0.05,10]}},"4228":{"id":4228,"name":"어장검","type":3,"lv":100,"weapon_color":0,"price":21500,"equ_next":0,"base":{"atk":1180,"hit":1260,"neijin":240},"exts":{"def_ign":[0.06,50],"sword_add":[0.06,10],"blood":[0.06,10]}},"4400":{"id":4400,"name":"송목도","type":2,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":46,"hit":64},"exts":{"def_add":[6,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"def_ign":[0.01,50]}},"4401":{"id":4401,"name":"적동단도","type":2,"lv":10,"weapon_color":0,"price":130,"equ_next":0,"base":{"atk":80,"hit":68},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"def_ign":[0.01,50]}},"4402":{"id":4402,"name":"청도대도","type":2,"lv":20,"weapon_color":0,"price":280,"equ_next":0,"base":{"atk":140,"hit":108},"exts":{"def_add":[18,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"def_ign":[0.02,50]}},"4403":{"id":4403,"name":"박도","type":2,"lv":30,"weapon_color":0,"price":430,"equ_next":0,"base":{"atk":215,"hit":168},"exts":{"def_add":[28,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"def_ign":[0.02,50]}},"4404":{"id":4404,"name":"유엽도","type":2,"lv":40,"weapon_color":0,"price":700,"equ_next":0,"base":{"atk":300,"hit":250},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"def_ign":[0.02,50]}},"4405":{"id":4405,"name":"오강도","type":2,"lv":50,"weapon_color":0,"price":1310,"equ_next":0,"base":{"atk":400,"hit":320},"exts":{"def_add":[55,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4406":{"id":4406,"name":"백련도","type":2,"lv":60,"weapon_color":0,"price":2510,"equ_next":0,"base":{"atk":520,"hit":376},"exts":{"def_add":[72,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[47,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4407":{"id":4407,"name":"안령도","type":2,"lv":70,"weapon_color":0,"price":3940,"equ_next":0,"base":{"atk":670,"hit":458},"exts":{"def_add":[93,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[66,100],"parry_add":[57,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4408":{"id":4408,"name":"팔괘도","type":2,"lv":80,"weapon_color":0,"price":5860,"equ_next":0,"base":{"atk":800,"hit":545},"exts":{"def_add":[120,100],"hp_add":[258,100],"speed_add":[68,100],"dodge_add":[86,100],"parry_add":[68,100],"def_ign":[0.04,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4409":{"id":4409,"name":"천운도","type":2,"lv":90,"weapon_color":0,"price":8570,"equ_next":4425,"base":{"atk":940,"hit":675},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.04,50],"mp_f":[4,5],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4411":{"id":4411,"name":"장작도","type":2,"lv":1,"weapon_color":0,"price":100,"equ_next":0,"base":{"atk":90,"hit":70},"exts":{"def_add":[22,145],"hp_add":[24,145],"speed_add":[11,145],"dodge_add":[9,145],"parry_add":[18,145]}},"4412":{"id":4412,"name":"복희도","type":2,"lv":90,"weapon_color":0,"price":5000,"equ_next":0,"base":{"atk":978,"hit":731},"exts":{"dodge_add":[80,100],"parry_add":[75,100],"def_ign":[0.03,50]}},"4413":{"id":4413,"name":"오강도","type":2,"lv":50,"weapon_color":0,"price":1500,"equ_next":0,"base":{"atk":420,"hit":340},"exts":{"def_ign":[0.03,10],"blood":[0.02,10]}},"4415":{"id":4415,"name":"백련도","type":2,"lv":60,"weapon_color":0,"price":2600,"equ_next":0,"base":{"atk":570,"hit":400},"exts":{"hp_add":[130,10],"blade_add":[0.05,10],"blood":[0.02,10]}},"4416":{"id":4416,"name":"귀투도","type":2,"lv":30,"weapon_color":0,"price":430,"equ_next":0,"base":{"atk":255,"hit":196},"exts":{"parry_add":[25,100],"def_ign":[0.03,100]}},"4417":{"id":4417,"name":"복시참","type":2,"lv":50,"weapon_color":0,"price":1310,"equ_next":0,"base":{"atk":460,"hit":340},"exts":{"parry_add":[45,100],"blood":[0.06,100]}},"4418":{"id":4418,"name":"운문대도","type":2,"lv":70,"weapon_color":0,"price":3940,"equ_next":0,"base":{"atk":740,"hit":465},"exts":{"hp_add":[300,100],"parry_add":[60,100],"def_ign":[0.02,100]}},"4419":{"id":4419,"name":"포정식칼","type":2,"lv":70,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":695,"hit":450},"exts":{"speed_add":[65,100],"def_ign":[0.05,50],"blood":[0.06,100]}},"4420":{"id":4420,"name":"약영도","type":2,"lv":90,"weapon_color":0,"price":8520,"equ_next":4426,"base":{"atk":920,"hit":720},"exts":{"def_add":[146,100],"hp_add":[319,100],"speed_add":[95,100],"dodge_add":[106,100],"parry_add":[80,100],"def_ign":[0.04,50],"mp_f":[5,5],"po_parry":[0.02,15],"po_dodge":[0.03,25]}},"4421":{"id":4421,"name":"쇄월중도","type":2,"lv":90,"weapon_color":0,"price":8680,"equ_next":4427,"base":{"atk":965,"hit":630},"exts":{"def_add":[148,100],"hp_add":[340,100],"speed_add":[81,100],"dodge_add":[107,100],"parry_add":[85,100],"def_ign":[0.05,50],"mp_f":[4,5],"po_parry":[0.03,25],"po_dodge":[0.02,15]}},"4422":{"id":4422,"name":"적혈날","type":2,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1000,"hit":740},"exts":{"blood":[0.1,100]}},"4423":{"id":4423,"name":"설주","type":2,"lv":90,"weapon_color":0,"price":8200,"equ_next":0,"base":{"atk":980,"hit":700},"exts":{"speed_add":[65,100],"def_ign":[0.04,50],"blade_add":[0.05,10]}},"4424":{"id":4424,"name":"교룡보도","type":2,"lv":90,"weapon_color":0,"price":8680,"equ_next":0,"base":{"atk":965,"hit":760},"exts":{"def_ign":[0.04,50],"blade_add":[0.05,10],"po_parry":[0.03,25]}},"4425":{"id":4425,"name":"천운도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1140,"hit":960,"neijin":55},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.04,50],"mp_f":[4,5],"po_parry":[0.02,10],"po_dodge":[0.02,10],"neij":[110,15]}},"4426":{"id":4426,"name":"약영도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1120,"hit":1020,"neijin":55},"exts":{"def_add":[146,100],"hp_add":[319,100],"speed_add":[95,100],"dodge_add":[106,100],"parry_add":[80,100],"def_ign":[0.04,50],"mp_f":[5,5],"po_parry":[0.02,15],"po_dodge":[0.03,25],"neij":[110,15]}},"4427":{"id":4427,"name":"쇄월중도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1170,"hit":890,"neijin":55},"exts":{"def_add":[148,100],"hp_add":[340,100],"speed_add":[81,100],"dodge_add":[107,100],"parry_add":[85,100],"def_ign":[0.05,50],"mp_f":[4,5],"po_parry":[0.03,25],"po_dodge":[0.02,15],"neij":[110,15]}},"4428":{"id":4428,"name":"금붕도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1140,"hit":960},"exts":{}},"4429":{"id":4429,"name":"수춘도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1200,"hit":1060,"neijin":206},"exts":{"def_ign":[0.06,50],"po_dodge":[0.05,25]}},"4430":{"id":4430,"name":"복희도","type":2,"lv":100,"weapon_color":0,"price":5000,"equ_next":0,"base":{"atk":1280,"hit":980,"neijin":211},"exts":{"dodge_add":[80,100],"parry_add":[75,100],"def_ign":[0.03,50]}},"4431":{"id":4431,"name":"설주","type":2,"lv":100,"weapon_color":0,"price":8200,"equ_next":0,"base":{"atk":1282,"hit":950,"neijin":214},"exts":{"speed_add":[65,100],"def_ign":[0.04,50],"blade_add":[0.05,10]}},"4432":{"id":4432,"name":"산신의 도끼","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1220,"hit":1050,"neijin":210},"exts":{"def_ign":[0.05,10],"blood":[0.05,10]}},"4433":{"id":4433,"name":"길도","type":2,"lv":20,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":275,"hit":225},"exts":{"parry_add":[55,100],"def_ign":[0.03,50]}},"4434":{"id":4434,"name":"마타언도","type":2,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1260,"hit":1010,"neijin":220},"exts":{"speed_add":[120,100],"blade_add":[0.05,10],"po_parry":[0.1,10]}},"4600":{"id":4600,"name":"송목곤","type":4,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":40,"hit":76},"exts":{"def_add":[6,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"def_ign":[0.01,10],"atk_extend":[0.01,50]}},"4601":{"id":4601,"name":"포동목곤","type":4,"lv":10,"weapon_color":0,"price":130,"equ_next":0,"base":{"atk":70,"hit":80},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"def_ign":[0.01,10],"atk_extend":[0.01,50]}},"4602":{"id":4602,"name":"숙동곤","type":4,"lv":20,"weapon_color":0,"price":280,"equ_next":0,"base":{"atk":120,"hit":125},"exts":{"def_add":[18,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"def_ign":[0.01,10],"atk_extend":[0.03,50]}},"4603":{"id":4603,"name":"제미곤","type":4,"lv":30,"weapon_color":0,"price":430,"equ_next":0,"base":{"atk":195,"hit":200},"exts":{"def_add":[28,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"def_ign":[0.01,10],"atk_extend":[0.03,50]}},"4604":{"id":4604,"name":"빈철곤","type":4,"lv":40,"weapon_color":0,"price":700,"equ_next":0,"base":{"atk":270,"hit":300},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"def_ign":[0.01,10],"atk_extend":[0.04,50]}},"4605":{"id":4605,"name":"개산곤","type":4,"lv":50,"weapon_color":0,"price":1310,"equ_next":0,"base":{"atk":360,"hit":380},"exts":{"def_add":[55,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"def_ign":[0.02,10],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.04,50]}},"4606":{"id":4606,"name":"반화곤","type":4,"lv":60,"weapon_color":0,"price":2510,"equ_next":0,"base":{"atk":465,"hit":450},"exts":{"def_add":[72,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[47,100],"def_ign":[0.02,10],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.06,50]}},"4607":{"id":4607,"name":"자오곤","type":4,"lv":70,"weapon_color":0,"price":3940,"equ_next":0,"base":{"atk":600,"hit":540},"exts":{"def_add":[93,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[66,100],"parry_add":[57,100],"def_ign":[0.02,10],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.06,50]}},"4608":{"id":4608,"name":"혼원곤","type":4,"lv":80,"weapon_color":0,"price":5860,"equ_next":0,"base":{"atk":700,"hit":640},"exts":{"def_add":[120,100],"hp_add":[258,100],"speed_add":[68,100],"dodge_add":[86,100],"parry_add":[68,100],"def_ign":[0.03,10],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.08,50]}},"4609":{"id":4609,"name":"흑살곤","type":4,"lv":90,"weapon_color":0,"price":8570,"equ_next":4635,"base":{"atk":835,"hit":800},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.03,10],"mp_f":[4,5],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.08,70]}},"4611":{"id":4611,"name":"죽곤","type":4,"lv":10,"weapon_color":0,"price":90,"equ_next":0,"base":{"atk":65,"hit":100},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"def_ign":[0.01,50]}},"4612":{"id":4612,"name":"수화곤","type":4,"lv":20,"weapon_color":0,"price":300,"equ_next":0,"base":{"atk":140,"hit":180},"exts":{"def_add":[18,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"def_ign":[0.01,50]}},"4613":{"id":4613,"name":"버들창","type":4,"lv":10,"weapon_color":0,"price":100,"equ_next":0,"base":{"atk":76,"hit":72},"exts":{"def_add":[8,100],"hp_add":[17,100],"speed_add":[10,100],"dodge_add":[6,100],"parry_add":[8,100],"def_ign":[0.02,50]}},"4614":{"id":4614,"name":"청동창","type":4,"lv":20,"weapon_color":0,"price":300,"equ_next":0,"base":{"atk":132,"hit":120},"exts":{"def_add":[18,100],"hp_add":[35,100],"speed_add":[15,100],"dodge_add":[13,100],"parry_add":[13,100],"def_ign":[0.02,50]}},"4615":{"id":4615,"name":"축월창","type":4,"lv":50,"weapon_color":0,"price":1280,"equ_next":0,"base":{"atk":420,"hit":400},"exts":{"speed_add":[40,100],"dodge_add":[35,100],"def_ign":[0.05,50]}},"4616":{"id":4616,"name":"낙일창","type":4,"lv":60,"weapon_color":0,"price":2280,"equ_next":0,"base":{"atk":500,"hit":420},"exts":{"def_add":[72,100],"hp_add":[157,100],"speed_add":[56,100],"dodge_add":[51,100],"parry_add":[47,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4617":{"id":4617,"name":"단악창","type":4,"lv":70,"weapon_color":0,"price":3860,"equ_next":0,"base":{"atk":640,"hit":514},"exts":{"def_add":[93,100],"hp_add":[206,100],"speed_add":[64,100],"dodge_add":[66,100],"parry_add":[57,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4618":{"id":4618,"name":"개산곤","type":4,"lv":50,"weapon_color":0,"price":1260,"equ_next":0,"base":{"atk":380,"hit":375},"exts":{"parry_add":[56,10],"def_ign":[0.02,10],"dmg_off":[0.01,10]}},"4619":{"id":4619,"name":"칠성쇄악창","type":4,"lv":80,"weapon_color":0,"price":5800,"equ_next":0,"base":{"atk":740,"hit":620},"exts":{"def_add":[140,100],"def_ign":[0.05,50]}},"4620":{"id":4620,"name":"반화곤","type":4,"lv":60,"weapon_color":0,"price":2600,"equ_next":0,"base":{"atk":515,"hit":475},"exts":{"def_add":[80,10],"parry_add":[50,10],"stick_add":[0.05,10]}},"4621":{"id":4621,"name":"낭아봉","type":4,"lv":30,"weapon_color":0,"price":430,"equ_next":0,"base":{"atk":230,"hit":240},"exts":{"def_add":[32,100],"def_ign":[0.02,100]}},"4622":{"id":4622,"name":"진마곤","type":4,"lv":50,"weapon_color":0,"price":1310,"equ_next":0,"base":{"atk":410,"hit":415},"exts":{"def_add":[62,100],"hp_add":[132,100],"parry_add":[44,100]}},"4623":{"id":4623,"name":"생철창","type":4,"lv":30,"weapon_color":0,"price":450,"equ_next":0,"base":{"atk":210,"hit":188},"exts":{"def_add":[28,100],"hp_add":[57,100],"speed_add":[25,100],"dodge_add":[20,100],"parry_add":[21,100],"def_ign":[0.02,50]}},"4624":{"id":4624,"name":"점강창","type":4,"lv":40,"weapon_color":0,"price":720,"equ_next":0,"base":{"atk":290,"hit":284},"exts":{"def_add":[40,100],"hp_add":[84,100],"speed_add":[36,100],"dodge_add":[29,100],"parry_add":[31,100],"def_ign":[0.02,50]}},"4625":{"id":4625,"name":"안령창","type":4,"lv":50,"weapon_color":0,"price":1280,"equ_next":0,"base":{"atk":386,"hit":360},"exts":{"def_add":[55,100],"hp_add":[116,100],"speed_add":[45,100],"dodge_add":[39,100],"parry_add":[40,100],"def_ign":[0.03,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4626":{"id":4626,"name":"창난창","type":4,"lv":80,"weapon_color":0,"price":6000,"equ_next":0,"base":{"atk":756,"hit":612},"exts":{"def_add":[120,100],"hp_add":[258,100],"speed_add":[75,100],"dodge_add":[86,100],"parry_add":[68,100],"def_ign":[0.05,50],"po_parry":[0.02,10],"po_dodge":[0.02,10]}},"4627":{"id":4627,"name":"쇄허창","type":4,"lv":90,"weapon_color":0,"price":8600,"equ_next":4636,"base":{"atk":900,"hit":720},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[96,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.05,50],"mp_f":[4,5],"po_parry":[0.02,15],"po_dodge":[0.03,25]}},"4628":{"id":4628,"name":"한천","type":4,"lv":100,"weapon_color":0,"price":22500,"equ_next":0,"base":{"atk":1060,"hit":1058},"exts":{"def_add":[185,100],"hp_add":[420,100],"speed_add":[110,100],"dodge_add":[132,100],"parry_add":[100,100],"def_ign":[0.07,50]}},"4629":{"id":4629,"name":"용두장","type":4,"lv":90,"weapon_color":0,"price":8420,"equ_next":0,"base":{"atk":860,"hit":840},"exts":{"def_add":[147,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.03,10],"mp_f":[5,5],"atk_extend":[0.09,50]}},"4630":{"id":4630,"name":"탐랑곤","type":4,"lv":90,"weapon_color":0,"price":8500,"equ_next":4637,"base":{"atk":850,"hit":820},"exts":{"def_add":[147,100],"hp_add":[340,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[90,100],"def_ign":[0.03,10],"mp_f":[4,5],"po_parry":[0.03,25],"po_dodge":[0.02,15],"atk_extend":[0.09,50]}},"4631":{"id":4631,"name":"쌍용창","type":4,"lv":70,"weapon_color":0,"price":3860,"equ_next":0,"base":{"atk":720,"hit":570},"exts":{"speed_add":[50,100],"def_ign":[0.03,10],"atk_extend":[0.06,50]}},"4632":{"id":4632,"name":"묵침","type":4,"lv":90,"weapon_color":0,"price":8600,"equ_next":0,"base":{"atk":950,"hit":770},"exts":{"parry_add":[75,100],"def_ign":[0.04,100],"po_parry":[0.04,10]}},"4633":{"id":4633,"name":"요화장창","type":4,"lv":60,"weapon_color":0,"price":2600,"equ_next":0,"base":{"atk":650,"hit":600},"exts":{"parry_add":[47,100],"def_ign":[0.02,50],"po_parry":[0.02,10]}},"4634":{"id":4634,"name":"수룡곤","type":4,"lv":90,"weapon_color":0,"price":8600,"equ_next":0,"base":{"atk":920,"hit":885},"exts":{"parry_add":[98,100],"po_parry":[0.02,100],"atk_extend":[0.1,100]}},"4635":{"id":4635,"name":"흑살곤","type":4,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":970,"hit":1040,"neijin":55},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.03,10],"mp_f":[4,5],"po_parry":[0.02,10],"po_dodge":[0.02,10],"atk_extend":[0.08,70],"neij":[110,15]}},"4636":{"id":4636,"name":"쇄허창","type":4,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":1060,"hit":960,"neijin":55},"exts":{"def_add":[147,100],"hp_add":[318,100],"speed_add":[96,100],"dodge_add":[105,100],"parry_add":[83,100],"def_ign":[0.05,50],"mp_f":[4,5],"po_parry":[0.02,10],"po_dodge":[0.03,10],"neij":[110,15]}},"4637":{"id":4637,"name":"탐랑곤","type":4,"lv":100,"weapon_color":0,"price":21930,"equ_next":0,"base":{"atk":985,"hit":1060,"neijin":55},"exts":{"def_add":[147,100],"hp_add":[340,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[90,100],"def_ign":[0.03,10],"mp_f":[4,5],"po_parry":[0.03,10],"po_dodge":[0.02,10],"atk_extend":[0.09,50],"neij":[110,15]}},"4638":{"id":4638,"name":"호익류금당","type":4,"lv":100,"weapon_color":0,"price":14560,"equ_next":0,"base":{"atk":1180,"hit":1040,"neijin":205},"exts":{"parry_add":[120,100],"mp_f":[8,5],"atk_extend":[0.12,10]}},"4800":{"id":4800,"name":"삼베 허리띠","type":5,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":42,"hp":60},"exts":{"atk_add":[6,80],"hit_add":[7,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"renxing":[10,30]}},"4801":{"id":4801,"name":"과피 허리띠","type":5,"lv":10,"weapon_color":0,"price":60,"equ_next":0,"base":{"def":60,"hp":96},"exts":{"atk_add":[10,80],"hit_add":[9,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"renxing":[20,30]}},"4802":{"id":4802,"name":"낭피 허리띠","type":5,"lv":20,"weapon_color":0,"price":200,"equ_next":0,"base":{"def":126,"hp":200},"exts":{"atk_add":[17,80],"hit_add":[14,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"renxing":[30,30]}},"4803":{"id":4803,"name":"낭철 허리띠","type":5,"lv":30,"weapon_color":0,"price":300,"equ_next":0,"base":{"def":202,"hp":320},"exts":{"atk_add":[26,80],"hit_add":[22,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"renxing":[40,30]}},"4804":{"id":4804,"name":"협객허리띠","type":5,"lv":40,"weapon_color":0,"price":420,"equ_next":0,"base":{"def":280,"hp":480},"exts":{"atk_add":[37,80],"hit_add":[34,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"hp_back":[30,5],"mp_f":[4,5],"dmg_off":[0.02,10],"renxing":[50,30]}},"4805":{"id":4805,"name":"사상허리띠","type":5,"lv":50,"weapon_color":0,"price":810,"equ_next":0,"base":{"def":400,"hp":650},"exts":{"atk_add":[49,80],"hit_add":[43,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"hp_back":[42,5],"mp_f":[5,5],"dmg_off":[0.02,10],"renxing":[65,30]}},"4806":{"id":4806,"name":"류운 허리띠","type":5,"lv":60,"weapon_color":0,"price":1460,"equ_next":0,"base":{"def":520,"hp":880},"exts":{"atk_add":[63,80],"hit_add":[50,100],"speed_add":[47,100],"dodge_add":[52,100],"parry_add":[47,100],"hp_back":[56,5],"mp_f":[6,5],"dmg_off":[0.02,10],"renxing":[80,30]}},"4807":{"id":4807,"name":"적연 허리띠","type":5,"lv":70,"weapon_color":0,"price":2460,"equ_next":0,"base":{"def":700,"hp":1120},"exts":{"atk_add":[81,80],"hit_add":[61,100],"speed_add":[57,100],"dodge_add":[68,100],"parry_add":[57,100],"hp_back":[64,5],"mp_f":[7,5],"dmg_off":[0.02,10],"renxing":[95,30]}},"4808":{"id":4808,"name":"청운 허리띠","type":5,"lv":80,"weapon_color":0,"price":3670,"equ_next":0,"base":{"def":860,"hp":1440},"exts":{"atk_add":[103,80],"hit_add":[72,100],"speed_add":[68,100],"dodge_add":[88,100],"parry_add":[68,100],"hp_back":[86,5],"mp_f":[8,5],"dmg_off":[0.02,10],"renxing":[105,30]}},"4809":{"id":4809,"name":"옥형 허리띠","type":5,"lv":90,"weapon_color":0,"price":5820,"equ_next":4821,"base":{"def":1285,"hp":2160},"exts":{"atk_add":[131,80],"hit_add":[89,100],"speed_add":[83,100],"dodge_add":[115,100],"parry_add":[83,100],"hp_back":[100,5],"mp_f":[9,5],"dmg_off":[0.02,10],"renxing":[120,30]}},"4811":{"id":4811,"name":"길달허리띠","type":5,"lv":90,"weapon_color":0,"price":5900,"equ_next":4822,"base":{"def":1320,"hp":2050},"exts":{"atk_add":[120,80],"hit_add":[89,100],"speed_add":[83,100],"dodge_add":[115,100],"parry_add":[83,100],"hp_back":[100,5],"mp_f":[9,5],"dmg_off":[0.02,10],"renxing":[140,30]}},"4812":{"id":4812,"name":"흑묵허리띠","type":5,"lv":90,"weapon_color":0,"price":5840,"equ_next":0,"base":{"def":1216,"hp":2200},"exts":{"atk_add":[131,80],"hit_add":[89,100],"speed_add":[83,100],"dodge_add":[115,100],"parry_add":[83,100],"hp_back":[100,5],"mp_f":[9,5],"dmg_off":[0.02,10],"renxing":[120,30]}},"4813":{"id":4813,"name":"오류도구","type":5,"lv":1,"weapon_color":0,"price":1,"equ_next":0,"base":{"def":1,"hp":1},"exts":{}},"4815":{"id":4815,"name":"취옥허리띠","type":5,"lv":20,"weapon_color":0,"price":200,"equ_next":0,"base":{"def":156,"hp":264},"exts":{"atk_add":[17,100],"hit_add":[14,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100]}},"4816":{"id":4816,"name":"자객허리띠","type":5,"lv":60,"weapon_color":0,"price":1600,"equ_next":0,"base":{"def":560,"hp":800},"exts":{"hit_add":[60,100],"speed_add":[32,100]}},"4817":{"id":4817,"name":"망우허리띠","type":5,"lv":80,"weapon_color":0,"price":3600,"equ_next":0,"base":{"def":800,"hp":1600},"exts":{"hp_add":[300,100],"dodge_add":[90,100],"dmg_off":[0.02,10]}},"4818":{"id":4818,"name":"명사허리띠","type":5,"lv":80,"weapon_color":0,"price":3600,"equ_next":0,"base":{"def":840,"hp":1580},"exts":{"hit_add":[75,100],"dodge_add":[92,100],"dmg_off":[0.02,100]}},"4819":{"id":4819,"name":"야마허리띠","type":5,"lv":90,"weapon_color":0,"price":5840,"equ_next":0,"base":{"def":1420,"hp":2200},"exts":{"atk_add":[180,100],"hit_add":[100,100]}},"4820":{"id":4820,"name":"구고 허리띠","type":5,"lv":90,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":1400,"hp":2250},"exts":{"atk_add":[150,100],"speed_add":[85,100],"mp_f":[12,100]}},"4821":{"id":4821,"name":"옥형 허리띠","type":5,"lv":100,"weapon_color":0,"price":14560,"equ_next":0,"base":{"def":1540,"hp":2880,"gq_base":55},"exts":{"atk_add":[131,80],"hit_add":[89,100],"speed_add":[83,100],"dodge_add":[115,100],"parry_add":[83,100],"hp_back":[160,5],"mp_f":[9,5],"dmg_off":[0.02,10],"renxing":[120,30],"gangqi":[100,15],"neij":[112,15]}},"4822":{"id":4822,"name":"길달허리띠","type":5,"lv":100,"weapon_color":0,"price":14560,"equ_next":0,"base":{"def":1580,"hp":2730,"gq_base":55},"exts":{"atk_add":[120,80],"hit_add":[89,100],"speed_add":[83,100],"dodge_add":[115,100],"parry_add":[83,100],"hp_back":[160,5],"mp_f":[9,5],"dmg_off":[0.02,10],"renxing":[140,30],"gangqi":[100,15],"neij":[102,15]}},"4823":{"id":4823,"name":"절음 허리띠","type":5,"lv":100,"weapon_color":0,"price":14560,"equ_next":0,"base":{"def":1620,"hp":3150,"gq_base":155},"exts":{"atk_add":[190,100],"hp_add":[400,100],"gangqi":[120,100]}},"4824":{"id":4824,"name":"월접 허리띠","type":5,"lv":100,"weapon_color":0,"price":14560,"equ_next":0,"base":{"def":1650,"hp":3050,"gq_base":150},"exts":{"hp_back":[200,100],"dmg_off":[0.02,100],"renxing":[120,100]}},"5000":{"id":5000,"name":"삼베아대","type":6,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"hit":40,"parry":20},"exts":{"atk_add":[6,80],"def_add":[8,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[10,30]}},"5001":{"id":5001,"name":"가죽아대","type":6,"lv":10,"weapon_color":0,"price":40,"equ_next":0,"base":{"hit":60,"parry":50},"exts":{"atk_add":[10,80],"def_add":[12,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[20,30]}},"5002":{"id":5002,"name":"홍동아대","type":6,"lv":20,"weapon_color":0,"price":120,"equ_next":0,"base":{"hit":96,"parry":80},"exts":{"atk_add":[17,80],"def_add":[24,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[30,30]}},"5003":{"id":5003,"name":"정강아대","type":6,"lv":30,"weapon_color":0,"price":180,"equ_next":0,"base":{"hit":150,"parry":125},"exts":{"atk_add":[26,80],"def_add":[36,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[40,30]}},"5004":{"id":5004,"name":"경영아대","type":6,"lv":40,"weapon_color":0,"price":270,"equ_next":0,"base":{"hit":225,"parry":184},"exts":{"atk_add":[37,80],"def_add":[50,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[50,30]}},"5005":{"id":5005,"name":"유용아대","type":6,"lv":50,"weapon_color":0,"price":500,"equ_next":0,"base":{"hit":284,"parry":240},"exts":{"atk_add":[49,80],"def_add":[68,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[65,30]}},"5006":{"id":5006,"name":"홍아아대","type":6,"lv":60,"weapon_color":0,"price":910,"equ_next":0,"base":{"hit":340,"parry":280},"exts":{"atk_add":[63,80],"def_add":[90,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[80,30],"po_parry":[0.03,15],"po_dodge":[0.03,15]}},"5007":{"id":5007,"name":"청명아대","type":6,"lv":70,"weapon_color":0,"price":1540,"equ_next":0,"base":{"hit":400,"parry":340},"exts":{"atk_add":[81,80],"def_add":[120,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[66,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[95,30],"po_parry":[0.03,15],"po_dodge":[0.03,15]}},"5008":{"id":5008,"name":"복마아대","type":6,"lv":80,"weapon_color":0,"price":2290,"equ_next":0,"base":{"hit":486,"parry":385},"exts":{"atk_add":[103,80],"def_add":[150,100],"hp_add":[258,100],"speed_add":[68,100],"dodge_add":[86,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[105,30],"po_parry":[0.03,15],"po_dodge":[0.03,15]}},"5009":{"id":5009,"name":"자미아대","type":6,"lv":90,"weapon_color":0,"price":3640,"equ_next":5018,"base":{"hit":640,"parry":450},"exts":{"atk_add":[131,80],"def_add":[214,100],"hp_add":[360,100],"speed_add":[83,100],"dodge_add":[105,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[120,30],"po_parry":[0.03,15],"po_dodge":[0.03,15]}},"5011":{"id":5011,"name":"낭피아대","type":6,"lv":10,"weapon_color":0,"price":45,"equ_next":0,"base":{"hit":64,"parry":48},"exts":{"atk_add":[12,100],"def_add":[14,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40]}},"5012":{"id":5012,"name":"자객아대","type":6,"lv":40,"weapon_color":0,"price":320,"equ_next":0,"base":{"hit":275,"parry":160},"exts":{"speed_add":[36,100]}},"5013":{"id":5013,"name":"혈복아대","type":6,"lv":80,"weapon_color":0,"price":2300,"equ_next":0,"base":{"hit":520,"parry":400},"exts":{"atk_add":[105,100],"blood":[0.05,100]}},"5014":{"id":5014,"name":"장봉아대","type":6,"lv":90,"weapon_color":0,"price":3860,"equ_next":0,"base":{"hit":736,"parry":480},"exts":{"speed_add":[65,100],"def_ign":[0.03,10],"po_parry":[0.04,15]}},"5015":{"id":5015,"name":"우스아대","type":6,"lv":90,"weapon_color":0,"price":3710,"equ_next":5019,"base":{"hit":665,"parry":420},"exts":{"atk_add":[131,100],"def_add":[214,100],"hp_add":[360,100],"speed_add":[83,100],"dodge_add":[105,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.05,40],"renxing":[140,30],"po_parry":[0.02,15],"po_dodge":[0.02,15]}},"5016":{"id":5016,"name":"월선아대","type":6,"lv":90,"weapon_color":0,"price":3850,"equ_next":0,"base":{"hit":610,"parry":480},"exts":{"atk_add":[131,100],"def_add":[214,100],"hp_add":[360,100],"speed_add":[83,100],"dodge_add":[105,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[120,30],"po_parry":[0.03,15],"po_dodge":[0.03,15]}},"5017":{"id":5017,"name":"소영아대","type":6,"lv":90,"weapon_color":0,"price":4230,"equ_next":0,"base":{"hit":742,"parry":440},"exts":{"hp_add":[360,100],"dmg_off":[0.02,5],"renxing":[120,20]}},"5018":{"id":5018,"name":"자미아대","type":6,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"hit":920,"parry":550,"gq_base":55},"exts":{"atk_add":[131,80],"def_add":[214,100],"hp_add":[360,100],"speed_add":[83,100],"dodge_add":[105,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.04,40],"renxing":[120,30],"po_parry":[0.03,15],"po_dodge":[0.03,15],"gangqi":[100,15],"neij":[112,15]}},"5019":{"id":5019,"name":"우스아대","type":6,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"hit":960,"parry":510,"gq_base":55},"exts":{"atk_add":[131,80],"def_add":[214,100],"hp_add":[360,100],"speed_add":[83,100],"dodge_add":[105,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"dmg_off":[0.02,10],"dmg_ref":[0.05,40],"renxing":[140,30],"po_parry":[0.02,15],"po_dodge":[0.02,15],"gangqi":[100,15],"neij":[112,15]}},"5020":{"id":5020,"name":"무궁","type":6,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"hit":990,"parry":580,"gq_base":130},"exts":{"atk_add":[140,100],"dodge_add":[108,100],"po_parry":[0.04,5]}},"5021":{"id":5021,"name":"영호아대","type":6,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"hit":890,"parry":610,"gq_base":110},"exts":{"def_add":[205,100],"hp_add":[360,100],"dmg_ref":[0.04,10]}},"5022":{"id":5022,"name":"유영구소","type":6,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"hit":980,"parry":590,"gq_base":130},"exts":{"atk_add":[160,100],"speed_add":[120,100],"renxing":[100,100]}},"5200":{"id":5200,"name":"면갑","type":7,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":70},"exts":{"atk_add":[6,80],"hit_add":[7,100],"def_add":[8,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"renxing":[10,25]}},"5201":{"id":5201,"name":"목화갑","type":7,"lv":10,"weapon_color":0,"price":90,"equ_next":0,"base":{"def":110},"exts":{"atk_add":[10,80],"hit_add":[9,100],"def_add":[12,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"renxing":[20,25]}},"5202":{"id":5202,"name":"가죽조끼","type":7,"lv":20,"weapon_color":0,"price":240,"equ_next":0,"base":{"def":230},"exts":{"atk_add":[17,80],"hit_add":[14,100],"def_add":[24,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"renxing":[30,25]}},"5203":{"id":5203,"name":"호심갑","type":7,"lv":30,"weapon_color":0,"price":360,"equ_next":0,"base":{"def":360},"exts":{"atk_add":[26,80],"hit_add":[22,100],"def_add":[36,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"renxing":[40,25]}},"5204":{"id":5204,"name":"연갑","type":7,"lv":40,"weapon_color":0,"price":540,"equ_next":0,"base":{"def":520},"exts":{"atk_add":[37,80],"hit_add":[34,100],"def_add":[50,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"dmg_off":[0.03,20],"dmg_ref":[0.05,20],"renxing":[50,25]}},"5205":{"id":5205,"name":"흑철갑","type":7,"lv":50,"weapon_color":0,"price":1000,"equ_next":0,"base":{"def":700},"exts":{"atk_add":[49,80],"hit_add":[43,100],"def_add":[68,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"dmg_off":[0.03,20],"dmg_ref":[0.05,20],"renxing":[65,25]}},"5206":{"id":5206,"name":"유리갑","type":7,"lv":60,"weapon_color":0,"price":1820,"equ_next":0,"base":{"def":920},"exts":{"atk_add":[63,80],"hit_add":[50,100],"def_add":[90,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[47,100],"dmg_off":[0.03,20],"dmg_ref":[0.05,20],"renxing":[80,25]}},"5207":{"id":5207,"name":"명광갑","type":7,"lv":70,"weapon_color":0,"price":3090,"equ_next":0,"base":{"def":1250},"exts":{"atk_add":[81,80],"hit_add":[61,100],"def_add":[120,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[66,100],"parry_add":[57,100],"dmg_off":[0.03,20],"dmg_ref":[0.05,20],"renxing":[100,25]}},"5208":{"id":5208,"name":"금사갑","type":7,"lv":80,"weapon_color":0,"price":4590,"equ_next":0,"base":{"def":1600},"exts":{"atk_add":[103,80],"hit_add":[72,100],"def_add":[150,100],"hp_add":[268,100],"speed_add":[68,100],"dodge_add":[86,100],"parry_add":[68,100],"dmg_off":[0.03,20],"dmg_ref":[0.05,20],"renxing":[125,25]}},"5209":{"id":5209,"name":"오잠보갑","type":7,"lv":90,"weapon_color":0,"price":7280,"equ_next":5219,"base":{"def":2400},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[230,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"dmg_off":[0.03,20],"dmg_ref":[0.06,20],"renxing":[150,25]}},"5211":{"id":5211,"name":"독경연갑","type":7,"lv":80,"weapon_color":0,"price":4500,"equ_next":0,"base":{"def":1640},"exts":{"hp_add":[286,100],"dmg_ref":[0.05,20]}},"5212":{"id":5212,"name":"금강갑","type":7,"lv":50,"weapon_color":0,"price":1000,"equ_next":0,"base":{"def":760},"exts":{"hp_add":[128,100],"dmg_ref":[0.1,100]}},"5213":{"id":5213,"name":"호여목갑","type":7,"lv":90,"weapon_color":0,"price":7280,"equ_next":5220,"base":{"def":2380},"exts":{"atk_add":[120,80],"hit_add":[89,100],"def_add":[230,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"dmg_off":[0.03,25],"dmg_ref":[0.05,20],"renxing":[175,25]}},"5214":{"id":5214,"name":"현정연갑","type":7,"lv":90,"weapon_color":0,"price":7280,"equ_next":0,"base":{"def":2450},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[230,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"dmg_off":[0.03,10],"dmg_ref":[0.05,20],"renxing":[150,30]}},"5215":{"id":5215,"name":"대승연갑","type":7,"lv":90,"weapon_color":0,"price":7280,"equ_next":0,"base":{"def":2640},"exts":{"hp_add":[420,100],"parry_add":[85,100],"dmg_ref":[0.06,100]}},"5216":{"id":5216,"name":"어린갑","type":7,"lv":60,"weapon_color":0,"price":1820,"equ_next":0,"base":{"def":1100},"exts":{"dodge_add":[50,100],"parry_add":[65,100],"dmg_off":[0.03,20]}},"5217":{"id":5217,"name":"도목갑","type":7,"lv":80,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1000},"exts":{}},"5218":{"id":5218,"name":"금사갑옷","type":7,"lv":90,"weapon_color":0,"price":7280,"equ_next":0,"base":{"def":2680},"exts":{"def_add":[265,100],"hp_add":[500,100],"dmg_off":[0.04,100]}},"5219":{"id":5219,"name":"오잠보갑","type":7,"lv":100,"weapon_color":0,"price":18210,"equ_next":0,"base":{"def":2880,"gq_base":55},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[230,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"dmg_off":[0.03,20],"dmg_ref":[0.06,20],"renxing":[150,25],"gangqi":[150,15],"neij":[112,15]}},"5220":{"id":5220,"name":"호여목갑","type":7,"lv":100,"weapon_color":0,"price":18210,"equ_next":0,"base":{"def":2850,"gq_base":55},"exts":{"atk_add":[120,80],"hit_add":[89,100],"def_add":[230,100],"hp_add":[400,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"dmg_off":[0.03,25],"dmg_ref":[0.05,20],"renxing":[175,25],"gangqi":[150,15],"neij":[102,15]}},"5221":{"id":5221,"name":"금선의","type":7,"lv":100,"weapon_color":0,"price":18210,"equ_next":0,"base":{"def":2930,"gq_base":150},"exts":{"def_add":[280,100],"parry_add":[110,100],"dmg_off":[0.04,100]}},"5222":{"id":5222,"name":"부독 유의","type":7,"lv":100,"weapon_color":0,"price":18210,"equ_next":0,"base":{"def":3105,"gq_base":160},"exts":{"def_add":[280,100],"hp_add":[500,100],"dmg_off":[0.05,100]}},"5223":{"id":5223,"name":"천마쇄갑","type":7,"lv":100,"weapon_color":0,"price":18210,"equ_next":0,"base":{"def":3260,"gq_base":165},"exts":{"mp_f":[15,100],"dmg_off":[0.03,100],"gangqi":[150,100]}},"5400":{"id":5400,"name":"동반지","type":8,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"hp":48,"speed":32},"exts":{"atk_add":[6,80],"hit_add":[7,100],"def_add":[8,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[10,10]}},"5401":{"id":5401,"name":"철반지","type":8,"lv":10,"weapon_color":0,"price":60,"equ_next":0,"base":{"hp":72,"speed":45},"exts":{"atk_add":[10,80],"hit_add":[9,100],"def_add":[12,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[20,10]}},"5402":{"id":5402,"name":"황옥반지","type":8,"lv":20,"weapon_color":0,"price":180,"equ_next":0,"base":{"hp":150,"speed":70},"exts":{"atk_add":[17,80],"hit_add":[14,100],"def_add":[24,100],"hp_add":[35,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[30,10]}},"5403":{"id":5403,"name":"진주반지","type":8,"lv":30,"weapon_color":0,"price":270,"equ_next":0,"base":{"hp":240,"speed":110},"exts":{"atk_add":[26,80],"hit_add":[22,100],"def_add":[36,100],"hp_add":[57,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[40,10]}},"5404":{"id":5404,"name":"흑철반지","type":8,"lv":40,"weapon_color":0,"price":400,"equ_next":0,"base":{"hp":360,"speed":160},"exts":{"atk_add":[37,80],"hit_add":[34,100],"def_add":[50,100],"hp_add":[84,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"mp_back":[1,1],"mp_f":[6,5],"renxing":[50,10]}},"5405":{"id":5405,"name":"양의반지","type":8,"lv":50,"weapon_color":0,"price":760,"equ_next":0,"base":{"hp":500,"speed":210},"exts":{"atk_add":[49,80],"hit_add":[43,100],"def_add":[68,100],"hp_add":[116,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"mp_back":[1,2],"mp_f":[8,5],"renxing":[65,10]}},"5406":{"id":5406,"name":"벽라반지","type":8,"lv":60,"weapon_color":0,"price":1380,"equ_next":0,"base":{"hp":675,"speed":240},"exts":{"atk_add":[63,80],"hit_add":[50,100],"def_add":[90,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[52,100],"parry_add":[47,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"mp_back":[1,1],"mp_f":[10,5],"renxing":[80,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5407":{"id":5407,"name":"적혈반지","type":8,"lv":70,"weapon_color":0,"price":2320,"equ_next":0,"base":{"hp":900,"speed":300},"exts":{"atk_add":[81,80],"hit_add":[61,100],"def_add":[120,100],"hp_add":[206,100],"speed_add":[57,100],"dodge_add":[68,100],"parry_add":[57,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"mp_back":[1,2],"mp_f":[14,5],"renxing":[95,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5408":{"id":5408,"name":"자금반지","type":8,"lv":80,"weapon_color":0,"price":3440,"equ_next":0,"base":{"hp":1120,"speed":340},"exts":{"atk_add":[103,80],"hit_add":[72,100],"def_add":[150,100],"hp_add":[258,100],"speed_add":[68,100],"dodge_add":[88,100],"parry_add":[68,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"mp_back":[1,1],"mp_f":[16,5],"renxing":[105,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5409":{"id":5409,"name":"청운반지","type":8,"lv":90,"weapon_color":0,"price":5460,"equ_next":5423,"base":{"hp":1600,"speed":400},"exts":{"atk_add":[140,80],"hit_add":[100,100],"def_add":[214,100],"hp_add":[360,100],"speed_add":[90,100],"dodge_add":[115,100],"parry_add":[90,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[100,5],"mp_back":[1,2],"mp_f":[17,5],"blood":[0.04,5],"renxing":[120,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5411":{"id":5411,"name":"청동반지","type":8,"lv":10,"weapon_color":0,"price":65,"equ_next":0,"base":{"hp":120,"speed":70},"exts":{"atk_add":[12,80],"hit_add":[16,100],"def_add":[14,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[13,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50]}},"5412":{"id":5412,"name":"난전옥반지","type":8,"lv":10,"weapon_color":0,"price":80,"equ_next":0,"base":{"hp":132,"speed":60},"exts":{"hp_back":[15,1]}},"5413":{"id":5413,"name":"뇌음반지","type":8,"lv":60,"weapon_color":0,"price":1560,"equ_next":0,"base":{"hp":720,"speed":260},"exts":{"hit_add":[50,100],"renxing":[60,10]}},"5414":{"id":5414,"name":"비운반지","type":8,"lv":40,"weapon_color":0,"price":400,"equ_next":0,"base":{"hp":330,"speed":198},"exts":{"speed_add":[31,100],"mp_f":[6,3]}},"5415":{"id":5415,"name":"무압반지","type":8,"lv":70,"weapon_color":0,"price":2320,"equ_next":0,"base":{"hp":963,"speed":316},"exts":{"atk_add":[81,100],"speed_add":[57,100],"dmg_ref":[0.02,20]}},"5416":{"id":5416,"name":"녹화반지","type":8,"lv":80,"weapon_color":0,"price":3440,"equ_next":0,"base":{"hp":1200,"speed":362},"exts":{"atk_add":[103,100],"parry_add":[68,100],"mp_back":[1,100]}},"5417":{"id":5417,"name":"칠색반지","type":8,"lv":50,"weapon_color":0,"price":760,"equ_next":0,"base":{"hp":580,"speed":225},"exts":{"speed_add":[43,100],"mp_f":[14,100]}},"5418":{"id":5418,"name":"유옥반지","type":8,"lv":80,"weapon_color":0,"price":3440,"equ_next":0,"base":{"hp":1186,"speed":373},"exts":{"atk_add":[103,100],"hit_add":[72,100],"mp_back":[1,1]}},"5419":{"id":5419,"name":"용호반지","type":8,"lv":90,"weapon_color":0,"price":5600,"equ_next":0,"base":{"hp":1840,"speed":425},"exts":{"hp_back":[160,5],"mp_back":[1,100]}},"5420":{"id":5420,"name":"소부반지","type":8,"lv":90,"weapon_color":0,"price":5410,"equ_next":5424,"base":{"hp":1780,"speed":375},"exts":{"atk_add":[125,80],"hit_add":[100,100],"def_add":[214,100],"hp_add":[320,100],"speed_add":[90,100],"dodge_add":[110,100],"parry_add":[90,100],"unarmed_add":[0.07,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[120,5],"mp_back":[1,2],"mp_f":[15,5],"blood":[0.04,5],"renxing":[140,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5421":{"id":5421,"name":"영소반지","type":8,"lv":90,"weapon_color":0,"price":5560,"equ_next":0,"base":{"hp":1630,"speed":415},"exts":{"atk_add":[140,100],"hit_add":[100,100],"def_add":[214,100],"hp_add":[360,100],"speed_add":[90,100],"dodge_add":[115,100],"parry_add":[90,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[100,5],"mp_back":[1,2],"mp_f":[17,5],"blood":[0.04,5],"renxing":[120,10],"po_parry":[0.02,5],"po_dodge":[0.02,5]}},"5422":{"id":5422,"name":"성화반지","type":8,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"hp":1850,"speed":420},"exts":{"hp_back":[100,5],"mp_f":[14,3]}},"5423":{"id":5423,"name":"청운반지","type":8,"lv":100,"weapon_color":0,"price":13650,"equ_next":0,"base":{"hp":2160,"speed":480,"neijin":55},"exts":{"atk_add":[140,80],"hit_add":[100,100],"def_add":[214,100],"hp_add":[360,100],"speed_add":[90,100],"dodge_add":[115,100],"parry_add":[90,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[150,5],"mp_back":[1,2],"mp_f":[17,5],"blood":[0.04,5],"renxing":[120,10],"po_parry":[0.02,5],"po_dodge":[0.02,5],"neij":[120,15]}},"5424":{"id":5424,"name":"소부반지","type":8,"lv":100,"weapon_color":0,"price":13650,"equ_next":0,"base":{"hp":2400,"speed":450,"neijin":55},"exts":{"atk_add":[125,80],"hit_add":[100,100],"def_add":[214,100],"hp_add":[320,100],"speed_add":[90,100],"dodge_add":[110,100],"parry_add":[90,100],"unarmed_add":[0.07,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[150,5],"mp_back":[1,2],"mp_f":[15,5],"blood":[0.04,5],"renxing":[140,10],"po_parry":[0.02,5],"po_dodge":[0.02,5],"neij":[105,15]}},"5425":{"id":5425,"name":"청형보계","type":8,"lv":100,"weapon_color":0,"price":13650,"equ_next":0,"base":{"hp":2450,"speed":520,"neijin":201},"exts":{"neij":[314,15]}},"5426":{"id":5426,"name":"운개견일","type":8,"lv":100,"weapon_color":0,"price":13650,"equ_next":0,"base":{"hp":2510,"speed":530,"neijin":204},"exts":{"mp_back":[2,2],"mp_f":[20,5]}},"5427":{"id":5427,"name":"무한","type":8,"lv":100,"weapon_color":0,"price":13650,"equ_next":0,"base":{"hp":2444,"speed":544,"neijin":244},"exts":{"atk_add":[244,80],"po_dodge":[0.04,5]}},"5600":{"id":5600,"name":"평안추","type":9,"lv":1,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":24,"dodge":30},"exts":{"atk_add":[6,80],"hit_add":[7,100],"def_add":[8,100],"hp_add":[13,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[10,10]}},"5601":{"id":5601,"name":"호신부","type":9,"lv":10,"weapon_color":0,"price":60,"equ_next":0,"base":{"def":36,"dodge":50},"exts":{"atk_add":[10,80],"hit_add":[9,100],"def_add":[12,100],"hp_add":[20,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[20,10]}},"5602":{"id":5602,"name":"옥정추","type":9,"lv":20,"weapon_color":0,"price":170,"equ_next":0,"base":{"def":76,"dodge":80},"exts":{"atk_add":[17,80],"hit_add":[14,100],"def_add":[24,100],"hp_add":[42,100],"speed_add":[13,100],"dodge_add":[13,100],"parry_add":[13,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[30,10]}},"5603":{"id":5603,"name":"진주추","type":9,"lv":30,"weapon_color":0,"price":250,"equ_next":0,"base":{"def":120,"dodge":125},"exts":{"atk_add":[26,80],"hit_add":[22,100],"def_add":[36,100],"hp_add":[68,100],"speed_add":[21,100],"dodge_add":[20,100],"parry_add":[21,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[40,10]}},"5604":{"id":5604,"name":"흑철추","type":9,"lv":40,"weapon_color":0,"price":370,"equ_next":0,"base":{"def":170,"dodge":185},"exts":{"atk_add":[37,80],"hit_add":[34,100],"def_add":[50,100],"hp_add":[101,100],"speed_add":[31,100],"dodge_add":[29,100],"parry_add":[31,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[30,5],"mp_f":[3,5],"renxing":[50,10]}},"5605":{"id":5605,"name":"양의추","type":9,"lv":50,"weapon_color":0,"price":710,"equ_next":0,"base":{"def":235,"dodge":240},"exts":{"atk_add":[49,80],"hit_add":[43,100],"def_add":[68,100],"hp_add":[139,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[42,5],"mp_f":[5,5],"renxing":[65,10]}},"5606":{"id":5606,"name":"청명옥","type":9,"lv":60,"weapon_color":0,"price":1280,"equ_next":0,"base":{"def":315,"dodge":280},"exts":{"atk_add":[63,80],"hit_add":[50,100],"def_add":[90,100],"hp_add":[186,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[47,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[56,5],"mp_f":[7,5],"renxing":[80,10]}},"5607":{"id":5607,"name":"무황추","type":9,"lv":70,"weapon_color":0,"price":2150,"equ_next":0,"base":{"def":420,"dodge":340},"exts":{"atk_add":[81,80],"hit_add":[61,100],"def_add":[120,100],"hp_add":[251,100],"speed_add":[57,100],"dodge_add":[66,100],"parry_add":[57,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[64,5],"mp_f":[9,5],"renxing":[95,10]}},"5608":{"id":5608,"name":"칠성부","type":9,"lv":80,"weapon_color":0,"price":3200,"equ_next":0,"base":{"def":560,"dodge":400},"exts":{"atk_add":[103,80],"hit_add":[72,100],"def_add":[150,100],"hp_add":[335,100],"speed_add":[68,100],"dodge_add":[86,100],"parry_add":[68,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[86,5],"mp_f":[11,5],"renxing":[105,10]}},"5609":{"id":5609,"name":"청운추","type":9,"lv":90,"weapon_color":0,"price":5000,"equ_next":5626,"base":{"def":800,"dodge":475},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[214,100],"hp_add":[420,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[100,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.03,5],"renxing":[120,10]}},"5611":{"id":5611,"name":"화동추","type":9,"lv":10,"weapon_color":0,"price":60,"equ_next":0,"base":{"def":45,"dodge":72},"exts":{"atk_add":[12,80],"hit_add":[16,100],"def_add":[14,100],"hp_add":[17,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[13,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50]}},"5612":{"id":5612,"name":"기린추","type":9,"lv":60,"weapon_color":0,"price":1280,"equ_next":0,"base":{"def":320,"dodge":270},"exts":{"parry_add":[48,100]}},"5613":{"id":5613,"name":"벽옥피리","type":9,"lv":80,"weapon_color":0,"price":3200,"equ_next":0,"base":{"def":530,"dodge":400},"exts":{"parry_add":[72,100],"def_ign":[0.05,50]}},"5614":{"id":5614,"name":"신포령","type":9,"lv":80,"weapon_color":0,"price":3200,"equ_next":0,"base":{"def":570,"dodge":440},"exts":{"hit_add":[78,100],"speed_add":[74,100]}},"5615":{"id":5615,"name":"고골추","type":9,"lv":80,"weapon_color":0,"price":3200,"equ_next":0,"base":{"def":550,"dodge":430},"exts":{"speed_add":[74,100],"hp_back":[94,5],"dmg_ref":[0.02,100]}},"5616":{"id":5616,"name":"기목각추","type":9,"lv":90,"weapon_color":0,"price":4800,"equ_next":5627,"base":{"def":740,"dodge":500},"exts":{"atk_add":[131,100],"hit_add":[89,100],"def_add":[214,100],"hp_add":[420,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[100,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.03,5],"renxing":[120,10]}},"5617":{"id":5617,"name":"배꽃옥","type":9,"lv":90,"weapon_color":0,"price":5200,"equ_next":0,"base":{"def":820,"dodge":460},"exts":{"atk_add":[131,100],"hit_add":[89,100],"def_add":[214,100],"hp_add":[420,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[100,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.03,5],"renxing":[120,10]}},"5618":{"id":5618,"name":"대내요패","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":840,"dodge":520},"exts":{"dmg_off":[0.01,5],"po_parry":[0.03,5],"po_dodge":[0.03,5]}},"5619":{"id":5619,"name":"참영추","type":9,"lv":90,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":925,"dodge":520},"exts":{"parry_add":[90,100],"dmg_off":[0.01,5],"po_dodge":[0.04,15]}},"5620":{"id":5620,"name":"평안결","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":860,"dodge":515},"exts":{"hp_add":[420,100],"dmg_ref":[0.03,5],"renxing":[100,10]}},"5621":{"id":5621,"name":"공영추","type":9,"lv":90,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":765,"dodge":510},"exts":{"hp_add":[400,100],"parry_add":[90,100],"dmg_ref":[0.04,5]}},"5622":{"id":5622,"name":"남병종","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":885,"dodge":490},"exts":{"dmg_off":[0.02,10],"renxing":[100,10]}},"5623":{"id":5623,"name":"제청","type":9,"lv":20,"weapon_color":0,"price":60,"equ_next":0,"base":{"def":36,"dodge":50},"exts":{"atk_add":[10,80],"hit_add":[9,100],"def_add":[12,100],"hp_add":[20,100],"speed_add":[8,100],"dodge_add":[6,100],"parry_add":[8,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"renxing":[20,10]}},"5624":{"id":5624,"name":"옻칠 무늬 조롱박","type":9,"lv":90,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":880,"dodge":500},"exts":{"parry_add":[90,100],"hp_back":[120,5],"mp_f":[12,5]}},"5625":{"id":5625,"name":"현무옥패","type":9,"lv":50,"weapon_color":0,"price":60,"equ_next":0,"base":{"def":320,"dodge":270},"exts":{"hp_add":[48,100]}},"5626":{"id":5626,"name":"청운추","type":9,"lv":100,"weapon_color":0,"price":12800,"equ_next":0,"base":{"def":960,"dodge":560,"neijin":55},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[214,100],"hp_add":[420,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[145,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.03,5],"renxing":[120,10],"neij":[112,15]}},"5627":{"id":5627,"name":"기목각추","type":9,"lv":100,"weapon_color":0,"price":12800,"equ_next":0,"base":{"def":890,"dodge":590,"neijin":55},"exts":{"atk_add":[131,80],"hit_add":[89,100],"def_add":[214,100],"hp_add":[420,100],"speed_add":[83,100],"dodge_add":[105,100],"parry_add":[83,100],"unarmed_add":[0.06,50],"sword_add":[0.05,50],"blade_add":[0.04,50],"stick_add":[0.05,50],"hp_back":[145,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.03,5],"renxing":[120,10],"neij":[112,15]}},"5628":{"id":5628,"name":"고목패","type":9,"lv":100,"weapon_color":0,"price":12800,"equ_next":0,"base":{"def":990,"dodge":640,"neijin":195},"exts":{"hp_add":[380,100],"dmg_off":[0.02,5],"dmg_ref":[0.04,5]}},"5629":{"id":5629,"name":"우의 향낭","type":9,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"def":1110,"dodge":610,"neijin":205},"exts":{"po_parry":[0.06,10],"po_dodge":[0.06,10]}},"5630":{"id":5630,"name":"옻칠 무늬 조롱박","type":9,"lv":100,"weapon_color":0,"price":9000,"equ_next":0,"base":{"def":1060,"dodge":590,"neijin":200},"exts":{"parry_add":[90,100],"hp_back":[120,5],"mp_f":[12,5]}},"5631":{"id":5631,"name":"구계추","type":9,"lv":100,"weapon_color":0,"price":12800,"equ_next":0,"base":{"def":1100,"dodge":630,"neijin":211},"exts":{"hp_add":[400,100],"mp_f":[12,10],"dmg_off":[0.02,10]}},"5632":{"id":5632,"name":"마노 사형팔찌","type":9,"lv":100,"weapon_color":0,"price":12800,"equ_next":0,"base":{"def":850,"dodge":690,"neijin":245},"exts":{"speed_add":[130,100],"dodge_add":[150,100],"mp_back":[1,100]}},"5704":{"id":5704,"name":"경여아대","type":6,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"hit":747,"parry":427},"exts":{"atk_add":[95,100],"speed_add":[75,100],"sword_add":[0.03,10]}},"5705":{"id":5705,"name":"장검허리띠","type":5,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1440,"hp":2200},"exts":{"hit_add":[89,100],"hp_back":[110,10],"mp_f":[8,10]}},"5706":{"id":5706,"name":"개왕갑","type":7,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":2570},"exts":{"hp_add":[500,100],"parry_add":[86,100],"dmg_ref":[0.04,5]}},"5707":{"id":5707,"name":"검","type":3,"lv":60,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":570,"hit":520},"exts":{"def_add":[80,100],"hp_add":[100,50],"speed_add":[60,100],"dodge_add":[58,100],"parry_add":[66,80],"def_ign":[0.01,50],"sword_add":[0.01,20],"mp_f":[5,10],"dmg_off":[0.01,30],"blood":[0.01,30],"po_parry":[0.01,30],"po_dodge":[0.01,30]}},"5708":{"id":5708,"name":"검","type":3,"lv":70,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":665,"hit":605},"exts":{"def_add":[100,100],"hp_add":[150,50],"speed_add":[70,100],"dodge_add":[68,100],"parry_add":[76,80],"def_ign":[0.01,50],"sword_add":[0.02,20],"mp_f":[6,10],"dmg_off":[0.01,30],"blood":[0.01,30],"po_parry":[0.02,30],"po_dodge":[0.02,30]}},"5709":{"id":5709,"name":"검","type":3,"lv":80,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":780,"hit":700},"exts":{"def_add":[110,100],"hp_add":[200,50],"speed_add":[80,100],"dodge_add":[78,100],"parry_add":[86,80],"def_ign":[0.01,50],"sword_add":[0.03,20],"mp_f":[7,10],"dmg_off":[0.01,30],"blood":[0.01,30],"po_parry":[0.03,30],"po_dodge":[0.03,30]}},"5710":{"id":5710,"name":"여후","type":3,"lv":90,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":980,"hit":950},"exts":{"hp_add":[250,50],"speed_add":[110,50],"dodge_add":[88,50],"parry_add":[98,50],"def_ign":[0.03,50],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"blood":[0.02,30],"po_parry":[0.01,30],"po_dodge":[0.02,30]}},"5711":{"id":5711,"name":"대하용작","type":3,"lv":90,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":1000,"hit":790},"exts":{"def_add":[300,50],"hp_add":[300,50],"dodge_add":[98,50],"parry_add":[138,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.02,50],"blood":[0.02,30],"po_parry":[0.02,30],"po_dodge":[0.01,30]}},"5712":{"id":5712,"name":"세묵진봉","type":3,"lv":90,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":950,"hit":970},"exts":{"def_add":[300,50],"hp_add":[250,50],"dodge_add":[90,50],"parry_add":[120,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"po_parry":[0.03,50],"po_dodge":[0.03,50]}},"5713":{"id":5713,"name":"아구","type":3,"lv":90,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":960,"hit":980},"exts":{"def_add":[250,50],"speed_add":[130,50],"dodge_add":[90,50],"parry_add":[95,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"blood":[0.03,50],"po_parry":[0.01,30],"po_dodge":[0.02,30]}},"5714":{"id":5714,"name":"여후","type":3,"lv":100,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":1170,"hit":1270,"neijin":225},"exts":{"hp_add":[250,50],"speed_add":[110,50],"dodge_add":[88,50],"parry_add":[98,50],"def_ign":[0.03,50],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"blood":[0.02,30],"po_parry":[0.01,30],"po_dodge":[0.02,30]}},"5715":{"id":5715,"name":"대하용작","type":3,"lv":100,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":1200,"hit":1120,"neijin":210},"exts":{"def_add":[300,50],"hp_add":[300,50],"dodge_add":[98,50],"parry_add":[138,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.02,50],"blood":[0.02,30],"po_parry":[0.02,30],"po_dodge":[0.01,30]}},"5716":{"id":5716,"name":"세묵진봉","type":3,"lv":100,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1300,"neijin":220},"exts":{"def_add":[300,50],"hp_add":[250,50],"dodge_add":[90,50],"parry_add":[120,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"po_parry":[0.03,50],"po_dodge":[0.03,50]}},"5717":{"id":5717,"name":"아구","type":3,"lv":100,"weapon_color":6,"price":0,"equ_next":0,"base":{"atk":1130,"hit":1250,"neijin":228},"exts":{"def_add":[250,50],"speed_add":[130,50],"dodge_add":[90,50],"parry_add":[95,50],"def_ign":[0.02,30],"sword_add":[0.04,20],"mp_f":[8,10],"dmg_off":[0.01,30],"blood":[0.03,50],"po_parry":[0.01,30],"po_dodge":[0.02,30]}},"5732":{"id":5732,"name":"태항","type":3,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1160,"hit":1240,"neijin":210},"exts":{"def_ign":[0.08,10],"sword_add":[0.08,10]}},"5736":{"id":5736,"name":"자부보갑","type":7,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":3100,"gq_base":200},"exts":{"hp_add":[400,50],"dmg_off":[0.04,10]}},"5737":{"id":5737,"name":"북악 허리띠","type":5,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1600,"hp":3200,"gq_base":180},"exts":{"mp_f":[25,50]}},"5738":{"id":5738,"name":"벽하보계","type":8,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"hp":2400,"speed":540,"neijin":220},"exts":{"speed_add":[100,50],"po_dodge":[0.05,50]}},"5755":{"id":5755,"name":"만용허리띠","type":5,"lv":80,"weapon_color":0,"price":6400,"equ_next":0,"base":{"def":820,"hp":1640},"exts":{"hp_add":[300,50],"parry_add":[92,100],"mp_f":[8,10]}},"5756":{"id":5756,"name":"한광단옥","type":1,"lv":80,"weapon_color":0,"price":5740,"equ_next":0,"base":{"atk":720,"hit":860},"exts":{"def_add":[160,100],"unarmed_add":[0.06,20],"blood":[0.03,20]}},"5758":{"id":5758,"name":"염화결","type":8,"lv":90,"weapon_color":0,"price":5600,"equ_next":0,"base":{"hp":1700,"speed":425},"exts":{"atk_add":[95,100],"speed_add":[75,100],"mp_back":[1,20]}},"5759":{"id":5759,"name":"연혼등","type":9,"lv":90,"weapon_color":0,"price":5600,"equ_next":0,"base":{"def":900,"dodge":550},"exts":{"def_add":[200,100],"mp_f":[10,10],"dmg_off":[0.01,5]}},"5760":{"id":5760,"name":"설화적룡갑","type":7,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":2480},"exts":{"hp_add":[360,100],"dmg_off":[0.01,5],"renxing":[120,5]}},"5761":{"id":5761,"name":"설화적룡갑","type":7,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":2970,"gq_base":150},"exts":{"hp_add":[360,100],"dmg_off":[0.01,5],"renxing":[120,5]}},"5800":{"id":5800,"name":"철목장갑","type":1,"lv":1,"weapon_color":0,"price":10,"equ_next":0,"base":{"atk":50,"hit":72},"exts":{"atk_add":[6,100],"hit_add":[7,100],"def_add":[6,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100]}},"5801":{"id":5801,"name":"미지 장비","type":7,"lv":1,"weapon_color":0,"price":4,"equ_next":0,"base":{},"exts":{}},"5802":{"id":5802,"name":"금강내갑","type":7,"lv":70,"weapon_color":0,"price":2460,"equ_next":0,"base":{"def":1280},"exts":{"atk_add":[61,100],"hit_add":[50,100],"def_add":[72,100],"hp_add":[157,100],"speed_add":[47,100],"dodge_add":[51,100],"parry_add":[47,100]}},"5803":{"id":5803,"name":"염주","type":9,"lv":40,"weapon_color":0,"price":420,"equ_next":0,"base":{"def":200,"dodge":180},"exts":{"hp_add":[80,100]}},"5804":{"id":5804,"name":"목탁추","type":4,"lv":1,"weapon_color":0,"price":5,"equ_next":0,"base":{"atk":50,"hit":72},"exts":{"atk_add":[6,100],"hit_add":[7,100],"def_add":[6,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100]}},"5805":{"id":5805,"name":"계봉","type":4,"lv":1,"weapon_color":0,"price":10,"equ_next":0,"base":{"atk":45,"hit":80},"exts":{"atk_add":[6,100],"hit_add":[7,100],"def_add":[6,100],"hp_add":[11,100],"speed_add":[5,100],"dodge_add":[4,100],"parry_add":[4,100]}},"5806":{"id":5806,"name":"주철선장","type":4,"lv":40,"weapon_color":0,"price":780,"equ_next":0,"base":{"atk":280,"hit":320},"exts":{"def_add":[30,100]}},"5807":{"id":5807,"name":"금강선장","type":4,"lv":60,"weapon_color":0,"price":2640,"equ_next":0,"base":{"atk":495,"hit":480},"exts":{"def_add":[64,100],"mp_f":[5,10]}},"5808":{"id":5808,"name":"복마선장","type":4,"lv":80,"weapon_color":0,"price":6400,"equ_next":0,"base":{"atk":750,"hit":720},"exts":{"def_add":[100,100],"mp_f":[10,10]}},"5809":{"id":5809,"name":"보리장","type":4,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":950,"hit":850},"exts":{"def_add":[165,100],"mp_f":[12,10],"atk_extend":[0.06,10]}},"5814":{"id":5814,"name":"정철장갑","type":1,"lv":40,"weapon_color":0,"price":750,"equ_next":0,"base":{"atk":280,"hit":400},"exts":{"def_add":[30,100]}},"5815":{"id":5815,"name":"금강장갑","type":1,"lv":60,"weapon_color":0,"price":2560,"equ_next":0,"base":{"atk":475,"hit":600},"exts":{"def_add":[64,100],"mp_f":[5,10]}},"5816":{"id":5816,"name":"강용장갑","type":1,"lv":80,"weapon_color":0,"price":5740,"equ_next":0,"base":{"atk":720,"hit":860},"exts":{"def_add":[100,100],"mp_f":[10,10]}},"5817":{"id":5817,"name":"금강염주","type":9,"lv":60,"weapon_color":0,"price":1560,"equ_next":0,"base":{"def":350,"dodge":300},"exts":{"hp_add":[120,100],"renxing":[100,20]}},"5818":{"id":5818,"name":"강마염주","type":9,"lv":80,"weapon_color":0,"price":3500,"equ_next":0,"base":{"def":600,"dodge":420},"exts":{"hp_add":[240,100],"renxing":[240,20]}},"5820":{"id":5820,"name":"자단염주","type":9,"lv":90,"weapon_color":0,"price":5600,"equ_next":0,"base":{"def":860,"dodge":500},"exts":{"hp_add":[420,100],"dmg_off":[0.01,5],"renxing":[200,20]}},"5821":{"id":5821,"name":"보제장각","type":1,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":880,"hit":1120},"exts":{"def_add":[200,100],"mp_f":[10,10],"dmg_off":[0.01,5]}},"5822":{"id":5822,"name":"랑가염주","type":9,"lv":90,"weapon_color":0,"price":5600,"equ_next":0,"base":{"def":825,"dodge":480},"exts":{"atk_add":[140,80],"hit_add":[95,100],"def_add":[250,100],"hp_add":[500,100],"speed_add":[90,100],"dodge_add":[120,100],"parry_add":[90,100],"unarmed_add":[0.06,50],"stick_add":[0.06,50],"hp_back":[180,5],"mp_f":[12,5],"dmg_off":[0.01,5],"dmg_ref":[0.05,5],"renxing":[200,20]}},"5823":{"id":5823,"name":"보리장","type":4,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1080,"neijin":215},"exts":{"def_add":[165,100],"mp_f":[12,10],"atk_extend":[0.06,10]}},"5824":{"id":5824,"name":"보제장각","type":1,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1060,"hit":1320,"neijin":220},"exts":{"def_add":[200,100],"mp_f":[10,10],"dmg_off":[0.01,5]}},"5825":{"id":5825,"name":"자단염주","type":9,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":980,"dodge":590,"neijin":200},"exts":{"hp_add":[420,100],"dmg_off":[0.01,5],"renxing":[200,20]}},"5854":{"id":5854,"name":"유운호수","type":6,"lv":30,"weapon_color":0,"price":200,"equ_next":0,"base":{"hit":156,"parry":168},"exts":{"hit_add":[14,100],"speed_add":[18,100]}},"5855":{"id":5855,"name":"영사장갑","type":1,"lv":40,"weapon_color":0,"price":670,"equ_next":0,"base":{"atk":278,"hit":390},"exts":{"def_ign":[0.03,10],"blood":[0.03,15]}},"5856":{"id":5856,"name":"윤상검","type":3,"lv":60,"weapon_color":0,"price":2680,"equ_next":0,"base":{"atk":490,"hit":500},"exts":{"hit_add":[30,100],"def_ign":[0.03,10]}},"5857":{"id":5857,"name":"난옥허리띠","type":5,"lv":60,"weapon_color":0,"price":1640,"equ_next":0,"base":{"def":540,"hp":950},"exts":{"hp_add":[130,100],"mp_f":[8,10]}},"5858":{"id":5858,"name":"현무내갑","type":7,"lv":80,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":1680},"exts":{"hp_add":[240,100],"hp_back":[80,50]}},"5859":{"id":5859,"name":"백용갑","type":7,"lv":60,"weapon_color":0,"price":2400,"equ_next":0,"base":{"def":980},"exts":{"parry_add":[60,100],"hp_back":[40,50]}},"5860":{"id":5860,"name":"단강","type":1,"lv":80,"weapon_color":0,"price":5640,"equ_next":0,"base":{"atk":710,"hit":825},"exts":{"parry_add":[80,100],"hp_back":[70,50],"dmg_off":[0.01,50]}},"5861":{"id":5861,"name":"선임","type":3,"lv":80,"weapon_color":0,"price":5780,"equ_next":0,"base":{"atk":760,"hit":700},"exts":{"speed_add":[82,100],"sword_add":[0.04,10]}},"5862":{"id":5862,"name":"노군부","type":9,"lv":90,"weapon_color":0,"price":5000,"equ_next":0,"base":{"def":850,"dodge":565},"exts":{"speed_add":[85,100],"po_parry":[0.03,5],"po_dodge":[0.02,5]}},"5863":{"id":5863,"name":"현신갑","type":7,"lv":90,"weapon_color":0,"price":5000,"equ_next":0,"base":{"def":2600},"exts":{"hp_add":[400,100],"dmg_off":[0.01,5],"dmg_ref":[0.03,5]}},"5864":{"id":5864,"name":"신소","type":1,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":885,"hit":1100},"exts":{"speed_add":[86,10],"hp_back":[150,5],"po_dodge":[0.03,5]}},"5865":{"id":5865,"name":"건곤","type":3,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":940,"hit":975},"exts":{"parry_add":[88,100],"def_ign":[0.03,10],"po_parry":[0.02,5]}},"5866":{"id":5866,"name":"신소","type":1,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1080,"hit":1280,"neijin":226},"exts":{"speed_add":[86,10],"hp_back":[150,5],"po_dodge":[0.03,5]}},"5867":{"id":5867,"name":"건곤","type":3,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1260,"neijin":218},"exts":{"parry_add":[88,100],"def_ign":[0.03,10],"po_parry":[0.02,5]}},"5901":{"id":5901,"name":"착날도","type":2,"lv":40,"weapon_color":0,"price":720,"equ_next":0,"base":{"atk":320,"hit":325},"exts":{"hit_add":[24,100],"speed_add":[28,100]}},"5902":{"id":5902,"name":"파풍도","type":2,"lv":60,"weapon_color":0,"price":2640,"equ_next":0,"base":{"atk":540,"hit":420},"exts":{"hit_add":[32,100],"speed_add":[42,100]}},"5903":{"id":5903,"name":"중침도","type":2,"lv":40,"weapon_color":0,"price":750,"equ_next":0,"base":{"atk":360,"hit":240},"exts":{"def_ign":[0.03,50]}},"5904":{"id":5904,"name":"붕산도","type":2,"lv":60,"weapon_color":0,"price":2750,"equ_next":0,"base":{"atk":600,"hit":360},"exts":{"def_ign":[0.04,50]}},"5905":{"id":5905,"name":"쇄봉경날","type":2,"lv":80,"weapon_color":0,"price":6000,"equ_next":0,"base":{"atk":850,"hit":560},"exts":{"hit_add":[70,100],"def_ign":[0.05,50]}},"5910":{"id":5910,"name":"격날아대","type":6,"lv":30,"weapon_color":0,"price":400,"equ_next":0,"base":{"hit":156,"parry":135},"exts":{"blade_add":[0.02,50]}},"5911":{"id":5911,"name":"쇄날아대","type":6,"lv":60,"weapon_color":0,"price":1000,"equ_next":0,"base":{"hit":336,"parry":270},"exts":{"blade_add":[0.03,50]}},"5912":{"id":5912,"name":"은봉아대","type":6,"lv":80,"weapon_color":0,"price":2500,"equ_next":0,"base":{"hit":472,"parry":370},"exts":{"blade_add":[0.04,50]}},"5913":{"id":5913,"name":"파악중날","type":2,"lv":80,"weapon_color":0,"price":6000,"equ_next":0,"base":{"atk":890,"hit":525},"exts":{"hit_add":[50,100],"def_ign":[0.07,50]}},"5916":{"id":5916,"name":"무명","type":2,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":955,"hit":710},"exts":{"speed_add":[80,100],"blade_add":[0.05,55],"mp_f":[4,5]}},"5917":{"id":5917,"name":"무명","type":2,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":990,"hit":750},"exts":{"speed_add":[85,100],"blade_add":[0.06,50],"mp_f":[5,5]}},"5918":{"id":5918,"name":"무명","type":2,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1025,"hit":790},"exts":{"speed_add":[90,100],"blade_add":[0.07,40],"mp_f":[6,5]}},"5919":{"id":5919,"name":"무명","type":2,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1250,"hit":1060,"neijin":230},"exts":{"speed_add":[90,100],"blade_add":[0.07,40],"mp_f":[6,5]}},"5920":{"id":5920,"name":"잔상도","type":2,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1240,"hit":1080,"neijin":220},"exts":{"hit_add":[120,100],"def_ign":[0.05,10],"po_parry":[0.05,5]}},"5950":{"id":5950,"name":"월녀검","type":3,"lv":60,"weapon_color":0,"price":3000,"equ_next":0,"base":{"atk":540,"hit":520},"exts":{"hit_add":[50,100],"parry_add":[45,100]}},"5951":{"id":5951,"name":"의천검","type":3,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1150},"exts":{"def_ign":[0.1,10],"hp_back":[100,10],"mp_f":[25,10]}},"5952":{"id":5952,"name":"금수허리띠","type":5,"lv":20,"weapon_color":0,"price":200,"equ_next":0,"base":{"def":135,"hp":240},"exts":{"dodge_add":[15,100]}},"5953":{"id":5953,"name":"창연추","type":9,"lv":40,"weapon_color":0,"price":750,"equ_next":0,"base":{"def":185,"dodge":200},"exts":{"mp_f":[5,4]}},"5958":{"id":5958,"name":"적금아대","type":6,"lv":40,"weapon_color":0,"price":320,"equ_next":0,"base":{"hit":240,"parry":186},"exts":{"speed_add":[40,100]}},"5959":{"id":5959,"name":"운연허리띠","type":5,"lv":60,"weapon_color":0,"price":1580,"equ_next":0,"base":{"def":560,"hp":940},"exts":{"dodge_add":[50,100],"unarmed_add":[0.02,50]}},"5960":{"id":5960,"name":"경운보갑","type":7,"lv":80,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":1560},"exts":{"speed_add":[65,100],"dmg_off":[0.03,50]}},"5961":{"id":5961,"name":"사상허리띠","type":5,"lv":50,"weapon_color":0,"price":810,"equ_next":0,"base":{"def":400,"hp":650},"exts":{"atk_add":[49,100],"hit_add":[43,100],"speed_add":[40,100],"dodge_add":[39,100],"parry_add":[40,100]}},"5962":{"id":5962,"name":"상월장갑","type":1,"lv":80,"weapon_color":0,"price":5640,"equ_next":0,"base":{"atk":700,"hit":840},"exts":{"speed_add":[85,100],"unarmed_add":[0.06,50],"mp_back":[1,3]}},"5963":{"id":5963,"name":"상화장검","type":3,"lv":80,"weapon_color":0,"price":5780,"equ_next":0,"base":{"atk":780,"hit":680},"exts":{"speed_add":[90,100],"dodge_add":[86,100],"def_ign":[0.05,50]}},"5965":{"id":5965,"name":"청휘한영경","type":9,"lv":90,"weapon_color":0,"price":6000,"equ_next":0,"base":{"def":895,"dodge":610},"exts":{"atk_add":[120,100],"mp_f":[10,5]}},"5966":{"id":5966,"name":"천운장갑","type":1,"lv":60,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":480,"hit":591},"exts":{"def_add":[72,100],"hp_add":[112,100],"speed_add":[35,100]}},"5968":{"id":5968,"name":"잔월장투","type":1,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":900,"hit":1045},"exts":{"dodge_add":[84,100],"def_ign":[0.02,10],"po_dodge":[0.02,10]}},"5969":{"id":5969,"name":"무상장검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":965,"hit":890},"exts":{"speed_add":[82,100],"mp_f":[5,10],"po_parry":[0.02,10]}},"5970":{"id":5970,"name":"잔월장투","type":1,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1080,"hit":1270,"neijin":226},"exts":{"dodge_add":[84,100],"def_ign":[0.02,10],"po_dodge":[0.02,10]}},"5971":{"id":5971,"name":"무상장검","type":3,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1150,"hit":1190,"neijin":218},"exts":{"speed_add":[82,100],"mp_f":[5,10],"po_parry":[0.02,10]}},"5972":{"id":5972,"name":"의천검","type":3,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1150,"neijin":220},"exts":{"def_ign":[0.1,10],"hp_back":[100,10],"mp_f":[25,10]}},"6905":{"id":6905,"name":"낭수추","type":9,"lv":40,"weapon_color":0,"price":370,"equ_next":0,"base":{"def":185,"dodge":200},"exts":{"hp_add":[101,100],"parry_add":[32,100]}},"6906":{"id":6906,"name":"소영창","type":4,"lv":60,"weapon_color":0,"price":2640,"equ_next":0,"base":{"atk":500,"hit":475},"exts":{"def_add":[64,100],"hp_back":[40,100]}},"6907":{"id":6907,"name":"항명반지","type":8,"lv":80,"weapon_color":0,"price":3440,"equ_next":0,"base":{"hp":1250,"speed":320},"exts":{"hit_add":[72,100],"parry_add":[68,100]}},"6908":{"id":6908,"name":"창아","type":4,"lv":80,"weapon_color":0,"price":2280,"equ_next":0,"base":{"atk":728,"hit":680},"exts":{"hp_add":[300,100],"def_ign":[0.02,100],"renxing":[100,100]}},"6909":{"id":6909,"name":"부중내갑","type":7,"lv":40,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":620},"exts":{"parry_add":[25,100],"dmg_off":[0.02,50]}},"6910":{"id":6910,"name":"후동내갑","type":7,"lv":50,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":840},"exts":{"parry_add":[35,100],"dmg_off":[0.03,50]}},"6911":{"id":6911,"name":"정철내갑","type":7,"lv":60,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1100},"exts":{"parry_add":[45,100],"dmg_off":[0.04,50]}},"6912":{"id":6912,"name":"오목내갑","type":7,"lv":80,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1600},"exts":{"parry_add":[75,100],"stick_add":[0.05,50],"dmg_off":[0.04,50]}},"6913":{"id":6913,"name":"40급 창","type":4,"lv":40,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1,"hit":1},"exts":{}},"6914":{"id":6914,"name":"신목보갑","type":7,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":2640},"exts":{"parry_add":[90,100],"stick_add":[0.06,50],"dmg_off":[0.04,50]}},"6915":{"id":6915,"name":"천랑북가","type":4,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":950,"hit":740},"exts":{"hp_add":[310,100],"def_ign":[0.04,100],"stick_add":[0.04,50]}},"6916":{"id":6916,"name":"천랑북가","type":4,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1190,"hit":1010,"neijin":220},"exts":{"hp_add":[310,100],"def_ign":[0.04,100],"stick_add":[0.04,50]}},"6917":{"id":6917,"name":"구소음","type":4,"lv":100,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1220,"neijin":225},"exts":{"stick_add":[0.05,50],"po_dodge":[0.04,10],"gangqi":[120,100]}},"7264":{"id":7264,"name":"천예지호","type":1,"lv":90,"weapon_color":0,"price":9000,"equ_next":0,"base":{"atk":890,"hit":1110},"exts":{"parry_add":[200,100],"unarmed_add":[0.04,10],"blood":[0.04,5]}},"7265":{"id":7265,"name":"벽월패","type":9,"lv":90,"weapon_color":0,"price":4800,"equ_next":0,"base":{"def":935,"dodge":540},"exts":{"hp_add":[300,100],"dmg_off":[0.02,5],"dmg_ref":[0.04,5]}},"7266":{"id":7266,"name":"역골","type":6,"lv":90,"weapon_color":0,"price":3860,"equ_next":0,"base":{"hit":770,"parry":500},"exts":{"atk_add":[131,100],"dodge_add":[88,100],"po_parry":[0.04,5]}},"7267":{"id":7267,"name":"여천동수","type":8,"lv":90,"weapon_color":0,"price":5410,"equ_next":0,"base":{"hp":1990,"speed":405},"exts":{"def_add":[214,100],"hp_add":[320,100],"mp_f":[15,5]}},"7283":{"id":7283,"name":"자양검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":935,"hit":900},"exts":{"def_ign":[0.04,10],"hp_back":[85,10],"mp_f":[8,10]}},"7284":{"id":7284,"name":"남병종","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":820,"dodge":450},"exts":{"dmg_off":[0.01,10],"renxing":[100,10]}},"7300":{"id":7300,"name":"협객내갑","type":7,"lv":1,"weapon_color":0,"price":500,"equ_next":0,"base":{"def":200},"exts":{"hp_add":[100,100]}},"7301":{"id":7301,"name":"협객허리띠","type":5,"lv":1,"weapon_color":0,"price":500,"equ_next":0,"base":{"def":125,"hp":200},"exts":{"hit_add":[30,100]}},"7302":{"id":7302,"name":"협객아대","type":6,"lv":1,"weapon_color":0,"price":500,"equ_next":0,"base":{"hit":100,"parry":80},"exts":{"def_ign":[0.05,100]}},"7303":{"id":7303,"name":"협객반지","type":8,"lv":1,"weapon_color":0,"price":500,"equ_next":0,"base":{"hp":150,"speed":70},"exts":{"hp_back":[30,100]}},"7304":{"id":7304,"name":"협객추","type":9,"lv":1,"weapon_color":0,"price":500,"equ_next":0,"base":{"def":75,"dodge":80},"exts":{"renxing":[100,100]}},"7950":{"id":7950,"name":"경기·장갑","type":1,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1050,"hit":1450},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7951":{"id":7951,"name":"경기·보도","type":2,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1280,"hit":1180},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7952":{"id":7952,"name":"경기·보검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1150,"hit":1300},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7953":{"id":7953,"name":"경기·장곤","type":4,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1120,"hit":1330},"exts":{"mp_f":[20,10],"blood":[0.05,10],"atk_extend":[0.08,10]}},"7954":{"id":7954,"name":"경기·장창","type":4,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1190,"hit":1250},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7955":{"id":7955,"name":"경기·신소","type":1,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":890,"hit":1250},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7956":{"id":7956,"name":"경기·협검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1050,"hit":1450},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7957":{"id":7957,"name":"경기·거검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1050,"hit":1450},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7958":{"id":7958,"name":"경기·사검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1050,"hit":1450},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}},"7959":{"id":7959,"name":"경기·염주","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1056,"dodge":616},"exts":{}},"7960":{"id":7960,"name":"경기·아대","type":6,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"hit":1193,"parry":594},"exts":{"def_add":[250,100],"hp_add":[450,100],"dmg_off":[0.05,10]}},"7961":{"id":7961,"name":"경기·허리띠","type":5,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1694,"hp":3168},"exts":{"def_add":[300,100],"hp_add":[500,100],"renxing":[200,10]}},"7962":{"id":7962,"name":"경기·흉갑","type":7,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":3168},"exts":{"def_add":[300,100],"hp_add":[500,100],"dmg_off":[0.05,10]}},"7963":{"id":7963,"name":"경기·반지","type":8,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"hp":2376,"speed":528},"exts":{"atk_add":[150,100],"hp_add":[350,100],"mp_f":[20,10]}},"7964":{"id":7964,"name":"경기·장식품","type":9,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"def":1056,"dodge":616},"exts":{"atk_add":[150,100],"def_ign":[0.05,10],"mp_f":[20,10]}},"7965":{"id":7965,"name":"경기·유검","type":3,"lv":90,"weapon_color":0,"price":0,"equ_next":0,"base":{"atk":1050,"hit":1450},"exts":{"def_ign":[0.05,10],"mp_f":[20,10],"blood":[0.05,10]}}},"fashion":{"3728":{"id":3728,"name":"寿衣","type":10,"lv":1,"desc":"这是一套用以给死者穿的寿衣，有许多讲究，外面为杏黄色，里子则是用红布做，无论内外衣，一律不用纽扣，只用小条布带。","origin_desc":"洛阳寿衣店购买"},"5700":{"id":5700,"name":"白潇劲装","type":10,"lv":1,"desc":"这是一件白色武者劲装，标志性的小牛皮护腕，腰带结绳盘扎，正是剑王阁入门弟子装扮。","origin_desc":"剑王阁时装"},"5701":{"id":5701,"name":"斩羽劲装","type":10,"lv":1,"desc":"剑王阁弟子日常穿着之一，所用蜀锦缝制，做工精巧，用料裁剪颇具自然之感，轻飘洒脱，身着此衣行动极为方便。","origin_desc":"剑王阁时装"},"5702":{"id":5702,"name":"云鲸劲装","type":10,"lv":1,"desc":"此衣专为剑王阁高阶剑客所缝制的劲装，白衣竖领，银线蓝纹，价值不菲。比斗之时，下摆摇动似云雾浮鲸一般，生动自然。","origin_desc":"剑王阁时装"},"5703":{"id":5703,"name":"聂王劲装","type":10,"lv":1,"desc":"这是剑王阁为无双剑客们所缝制的劲装，粗绳腰饰同蜀锦衣饰所搭配，精巧同自然相碰撞，烘托出剑客出尘无敌之气势，此衣轻巧至极，又强韧结实，确是天下剑客都想拥有的宝衣。","origin_desc":"剑王阁时装"},"5725":{"id":5725,"name":"恒山常服","type":10,"lv":1,"desc":"恒山派的日常装束，深蓝的长袍配以黑色皮革护腕与腰带，整体简约而规整，轻便且实用。","origin_desc":"恒山派"},"5726":{"id":5726,"name":"太恒劲装","type":10,"lv":1,"desc":"深蓝主调底衣配以护具，胸口暗袋还能绑缚暗器，衣上点缀白纹云饰，似将月色裁作纹路，流云落于衣间，朴素中藏着锋芒。","origin_desc":"恒山派"},"5727":{"id":5727,"name":"天峰长衫","type":10,"lv":1,"desc":"深蓝袍身宽而不松，玄黑披风垂落增添沉敛气场，腰间银饰勾出利落轮廓，动时如乌云翻涌，静时如山峰挺立。","origin_desc":"恒山派"},"5728":{"id":5728,"name":"神溪澜袍","type":10,"lv":1,"desc":"此袭神溪澜袍，暗蓝袍身遍覆绣纹，云纹柔润似溪雾，山纹厚重如恒岳，螭纹灵动若涧龙，鞋履与下摆以黄铜银饰点缀，尽显名望。","origin_desc":"恒山派"},"5729":{"id":5729,"name":"玄岳带","type":11,"lv":1,"desc":"玄岳带由靛蓝软布裁制，白色羊脂玉点缀其上，因羊脂玉温润亲肤，触之沁凉，可使佩戴之人稍舒燥意。","origin_desc":"恒山派"},"5730":{"id":5730,"name":"北柱冠","type":11,"lv":1,"desc":"北柱冠承载恒山流云与山林，青蓝鎏银晕开枝桠，云缠山、花栖梢，鸟影隐于纹间，恍是将这一抹秀色，化作头顶一痕春。","origin_desc":"恒山派"},"5731":{"id":5731,"name":"会仙顶","type":11,"lv":1,"desc":"据传会仙顶乃是一位恒山仙人之物，戴时可闻云间香，托时能见山巅光，发间一拢，便似牵了云雾、沾了山神衣袂。","origin_desc":"恒山派"},"5739":{"id":5739,"name":"除鬼面","type":12,"lv":1,"desc":"该面以绯炎铁为胎，外覆深红哑光釉漆，裂唇獠牙纹路透着狠厉，具有除鬼辟邪之功。","origin_desc":"恒山派"},"5740":{"id":5740,"name":"蜀灿明珠","type":11,"lv":1,"desc":"这是蜀地文脉浸养出的蜀灿明珠，金与青铜错叠交织，纹路里藏着蜀地山林的轮廓，恰似沃野间的蜀山秀色。","origin_desc":"恒山派"},"5741":{"id":5741,"name":"照青山","type":10,"lv":1,"desc":"民众们为了感谢你的救命之恩，为你织就的衣裳。剪裁得体，舒适轻便，虽说用料算不得名贵，但能感受到众人沉甸甸的心意。","origin_desc":"恒山派"},"5742":{"id":5742,"name":"袍哥衣","type":10,"lv":1,"desc":"袍哥衣是蜀地义士装束，以深绿色粗布为底，布料厚实耐磨，衣身宽舒不拖沓，十分便于奔走。","origin_desc":"恒山派"},"5750":{"id":5750,"name":"无面劲装","type":10,"lv":1,"desc":"无面人日常装束，衣服有黑红两个色调构成，威慑感十足，腰部是一根红色的编织绳，收紧后行动变得更加方便。","origin_desc":"极乐谷时装"},"5751":{"id":5751,"name":"极乐袄","type":10,"lv":1,"desc":"这是极乐徒方可穿着的雪袄，内衬是一件保暖的皮衣，涂抹着彩绘，极为绚丽；外衣是一件红色的雪袄，下摆处用金丝编织着腾起的云雾，华贵逼人。","origin_desc":"极乐谷时装"},"5752":{"id":5752,"name":"无面","type":12,"lv":1,"desc":"这是一个白色的面具，质地普通；眼睛下方抹着淡淡的朱红色，给人一种凉薄感。","origin_desc":"极乐谷时装"},"5753":{"id":5753,"name":"活死","type":12,"lv":1,"desc":"这是一个黑色的铁面具，手感粗糙。","origin_desc":"极乐谷时装"},"5754":{"id":5754,"name":"极乐","type":12,"lv":1,"desc":"这是一个檀木面具，表面用彩色的颜料绘制着一个怒目的形象，给人无形的威慑感。","origin_desc":"极乐谷时装"},"5810":{"id":5810,"name":"青布僧衣","type":10,"lv":1,"desc":"这是一件寻常的青布僧衣，一般刚入寺院的小沙弥才会穿这样的衣服。","origin_desc":"少林寺时装"},"5811":{"id":5811,"name":"黄布僧衣","type":10,"lv":1,"desc":"这是一件寻常的黄布僧衣，寺中的武僧常穿此服。","origin_desc":"少林寺时装"},"5812":{"id":5812,"name":"罗汉僧袍","type":10,"lv":1,"desc":"这是一件金丝镶边的僧袍，用木棉缝制而","origin_desc":"少林寺时装"},"5813":{"id":5813,"name":"伏魔袈裟","type":10,"lv":1,"desc":"这是一件金光闪闪的袈裟，据说此袈裟是由数百年前达摩老祖携入中原，乃是佛家无上降魔法宝。","origin_desc":"少林寺时装"},"5819":{"id":5819,"name":"金刚袈裟","type":10,"lv":1,"desc":"这是一件暗棕色的袈裟，用上好的布匹缝制而成，有金丝镶于其中，乃佛门珍贵之衣饰。","origin_desc":"少林寺时装"},"5850":{"id":5850,"name":"八卦道袍","type":10,"lv":1,"desc":"这是一件由粗麻布缝制而成的道袍，虽然略显粗糙，但也朴质舒适。","origin_desc":"太乙教时装"},"5851":{"id":5851,"name":"银纹道袍","type":10,"lv":1,"desc":"这是一件精心缝制的道袍，其上还以少量银线描绘出精美的花纹，一看便知是匠人用心之作。","origin_desc":"太乙教时装"},"5852":{"id":5852,"name":"玄羽道袍","type":10,"lv":1,"desc":"这是一件由能工巧匠以上等面料，悉心缝制七七四十九日而成的道袍，上面的花纹繁复异常，犹如鸟羽，故称玄羽道袍。","origin_desc":"太乙教时装"},"5853":{"id":5853,"name":"天师袍","type":10,"lv":1,"desc":"这件道袍乃天子御赐太乙教之物，为御用匠人所制，非得道真人不可穿着。","origin_desc":"太乙教时装"},"5906":{"id":5906,"name":"残刃劲装","type":10,"lv":1,"desc":"这是一件无袖的武者劲装，一身暗红彰显了天刀门刀客身份，整体做工精致，让穿着者能自由自在的施展招式。","origin_desc":"天刀门时装"},"5907":{"id":5907,"name":"耀刀劲装","type":10,"lv":1,"desc":"天刀门刀客穿着，暗红色配以金色镶边的整体着色尽显其人在天刀门中登堂入室的地位，衣装看似复杂，实则轻便无比，毫不影响比武斗技。","origin_desc":"天刀门时装"},"5908":{"id":5908,"name":"千锋劲装","type":10,"lv":1,"desc":"专为天刀门内武艺高强之刀客缝制的劲装，千锋劲装之主必是天刀诸多刀客中出类拔萃之人，比斗时，劲装之流苏于刀光剑舞间跃动，好似千锋随行，华彩异常。","origin_desc":"天刀门时装"},"5909":{"id":5909,"name":"空鸣劲装","type":10,"lv":1,"desc":"天刀门专为门下无出其右之刀客所制之劲装，此劲装由黑蛟皮与紫金丝编织而成，轻若鸿毛，却又非等闲兵刃可断，可谓是不可多得的衣中翘楚。","origin_desc":"天刀门时装"},"5954":{"id":5954,"name":"逆云劲装","type":10,"lv":1,"desc":"这是一件干净利落的粉色劲装，做工十分细致，服装边缘是一圈精致的刺绣，十分轻盈贴身，广受泠月各方弟子喜爱。","origin_desc":"泠月宫时装"},"5955":{"id":5955,"name":"烟罗锦裙","type":10,"lv":1,"desc":"泠月弟子衣着，看似繁复实则精巧的长裙，宽大裙幅逶迤身后，表面所覆的白纱显得淡雅又多了几分出尘气质。","origin_desc":"泠月宫时装"},"5956":{"id":5956,"name":"拂月长裙","type":10,"lv":1,"desc":"泠月弟子衣着，由上好的丝线缝制而成的长裙，有着让人眼前一亮的外观，腰间两条缎带垂下，衬着腰封的金色刺绣好似微风拂明月一般。","origin_desc":"泠月宫时装"},"5957":{"id":5957,"name":"金缕缎裙","type":10,"lv":1,"desc":"这是一件由泠月上好丝锦制成的纱裙，薄纱上面的花纹乃是暗金线织就，点缀在腰带上的则是细小而浑圆的晶石，如星光闪烁，透着繁迷的贵气。","origin_desc":"泠月宫时装"},"5964":{"id":5964,"name":"蝶纹纱裙","type":10,"lv":1,"desc":"这是一套泠月织造间所制的纱裙，做工十分精致，袖口与下襟处以淡粉色向上渐变，宛若一片片的花瓣飘落，腰带上挂着花一般的金属配饰，穿在身上还有一股似有似无的香气萦绕四周。","origin_desc":"泠月宫时装"},"5967":{"id":5967,"name":"金蝶宝钗","type":11,"lv":1,"desc":"这根钗子以纯金打制而成，宛若一只金色的蝴蝶停在发间，随时准备翩然飞走一般。","origin_desc":"泠月宫时装"},"6901":{"id":6901,"name":"护身便甲","type":10,"lv":1,"desc":"由粗布缝制而成的便衣，在胸口和一些位置镶以铸铁，可有一定的防护能力。","origin_desc":"苍狼门时装"},"6902":{"id":6902,"name":"苍狼轻甲","type":10,"lv":1,"desc":"苍狼所存之山纹甲，凭特殊工艺所铸之铁片如燕羽般轻盈，外罩以布袍以显江湖门派之特色。","origin_desc":"苍狼门时装"},"6903":{"id":6903,"name":"啸狼轻甲","type":10,"lv":1,"desc":"此轻甲比之传统山纹甲更为简便，只于要害处镶嵌护铁，将灵便与防护之平衡做到了极致。","origin_desc":"苍狼门时装"},"6904":{"id":6904,"name":"驭狼轻甲","type":10,"lv":1,"desc":"云蚕凝丝所织之布甲下罩着的便是玄铁所铸之苍狼特制云纹甲，配有狼髯饰物，尽显苍狼之不俗。","origin_desc":"苍狼门时装"},"7000":{"id":7000,"name":"短布衣","type":10,"lv":1,"desc":"这是一件寻常的麻布短衫，做工非常粗糙，穿在身上很寒碜。","origin_desc":"初始时装"},"7001":{"id":7001,"name":"长布袍","type":10,"lv":1,"desc":"这是一件藏青色的寻常短衫，做工马马虎虎，不过用来日常生活是足够了。","origin_desc":"姑苏布庄购买"},"7002":{"id":7002,"name":"天行衫","type":10,"lv":1,"desc":"此衫乃是由天蚕丝所制，穿在身上轻盈无比，袖口与腰封处干净利落，广受一众江湖侠士的喜爱。","origin_desc":"杭州布庄购买"},"7003":{"id":7003,"name":"劲装长袍","type":10,"lv":1,"desc":"这是一件由凤鸣集最好的绣娘所缝制的长衫，做工非常细致，穿在身上很舒服。","origin_desc":"姑苏布庄购买"},"7004":{"id":7004,"name":"绸布衫","type":10,"lv":1,"desc":"这是一套白色的绸布衫，穿在身上自然散发着一种儒雅气质，多为儒生所青睐。","origin_desc":"洛阳布庄购买"},"7005":{"id":7005,"name":"短打劲装","type":10,"lv":1,"desc":"这是一件干净利落的短布衫，穿着战斗也不会觉得有丝毫拖沓。","origin_desc":"田鹏专属时装"},"7006":{"id":7006,"name":"青衫","type":10,"lv":1,"desc":"这是一件青色的长衫，穿在身上颇有一番宗师的神采。","origin_desc":"凤鸣集布庄购买"},"7007":{"id":7007,"name":"玄衫","type":10,"lv":1,"desc":"这是一件玄色长衫，穿在身上给人一种莫名的神秘感。","origin_desc":"孙邪任务获取"},"7008":{"id":7008,"name":"劲装长衫","type":10,"lv":1,"desc":"这是一件长衫，质地非常轻巧舒适，适合习武之人穿着，稍微混出点名堂的江湖人士都喜欢穿。","origin_desc":"姑苏布庄购买"},"7009":{"id":7009,"name":"乌缕衫","type":10,"lv":1,"desc":"这件乌缕衫是用江南绣庄独有的针法编织而成，穿在身上不仅显身材，而且特有气质。","origin_desc":"拘魂阁时装"},"7010":{"id":7010,"name":"云罗衫","type":10,"lv":1,"desc":"这是一件挺拔的长衫，可以让人气质大增，稍微混出点名堂的江湖人士都非常喜爱。","origin_desc":"凤鸣集布庄购买"},"7011":{"id":7011,"name":"紫沉衣","type":10,"lv":1,"desc":"由上好的紫色绸缎所缝制，耐脏不易破损，公门中人多有穿戴。","origin_desc":"杭州布庄购买"},"7012":{"id":7012,"name":"六合袍","type":10,"lv":1,"desc":"此衣袍蕴含玄学六合之理，看久了似乎有种让人眼花目眩的感觉。","origin_desc":"帮会成就"},"7013":{"id":7013,"name":"凌云衫","type":10,"lv":1,"desc":"这件轻盈华美的衣袍乃是用一种极其坚韧的丝线制成，穿上甚至能给敌人“飘飘有凌云之气，似游天地之闲意”之感。","origin_desc":"墨门副本掉落"},"7014":{"id":7014,"name":"葛布袍","type":10,"lv":1,"desc":"这是一件葛布袍，因为比较耐穿，所以比较受江湖人士的欢迎。","origin_desc":"杭州布庄购买"},"7015":{"id":7015,"name":"蓝布袍","type":10,"lv":1,"desc":"这是一件蓝布袍，因为比较耐穿，所以比较受江湖人士的欢迎。","origin_desc":"洛阳布庄购买"},"7016":{"id":7016,"name":"青竹衫","type":10,"lv":1,"desc":"这是一件由别人丢弃的陈旧杂碎布片制成的衣衫，常常是僧人为了表示苦修，破除对穿着的贪求所穿。","origin_desc":"姑苏布庄购买"},"7017":{"id":7017,"name":"夜行衣","type":10,"lv":1,"desc":"这是一件普通的夜行衣，穿上能在夜间出行更不易被发现，隐藏行踪。","origin_desc":"拘魂阁时装"},"7018":{"id":7018,"name":"麻布短衫","type":10,"lv":1,"desc":"这是一件普通的麻布短衫，在江湖上很常见。","origin_desc":"忘忧村木柜获取"},"7019":{"id":7019,"name":"紫色绸衫","type":10,"lv":1,"desc":"这件粉红色的绸衫上面绣着几道金边，仔细闻起来还有一股淡淡的清香。","origin_desc":"苏念雪专属时装"},"7020":{"id":7020,"name":"狼皮袄","type":10,"lv":1,"desc":"这件皮袄是用狼皮做成的，穿在身上非常暖和，就是有股味道令人作呕。","origin_desc":"忘忧村强盗山洞搜索"},"7021":{"id":7021,"name":"道袍","type":10,"lv":1,"desc":"这是一件道袍，道袍前面画有太极两仪的阴阳鱼图案，后面则是八卦的卦象。","origin_desc":"泰山老道士几率掉落"},"7022":{"id":7022,"name":"赤翊衫","type":10,"lv":1,"desc":"此衫乃是上好的赤色绸缎所制，以数层金丝镶边，配着墨黑的底衬，显得雍容华贵。","origin_desc":"钟无月专属时装"},"7023":{"id":7023,"name":"练功服","type":10,"lv":1,"desc":"这是一件武馆里常见的练功服。","origin_desc":"武馆获取"},"7024":{"id":7024,"name":"赤绸锦衫","type":10,"lv":1,"desc":"这是一套暗朱色的织锦华服，由上好的江南布料制成，外衫的袖口与下摆处有细细的金丝缠绕，穿在身上利落又不失贵气。","origin_desc":"泉州布庄购买"},"7025":{"id":7025,"name":"薄罗长袍","type":10,"lv":1,"desc":"这是一套棕灰色的长袍，袖口紧箍，下摆适中，长袍上的花纹并不多，但仅有的几处无一不是精心刺绣，穿在身上有种简约的华美之感。","origin_desc":"泉州布庄购买"},"7026":{"id":7026,"name":"白绸锦衣","type":10,"lv":1,"desc":"这是一套如雪一般的白绸所缝制而成的长衣，穿在身上显得出尘脱俗，气质非凡。","origin_desc":"血衣楼主几率掉落"},"7027":{"id":7027,"name":"琳琅衫","type":10,"lv":1,"desc":"这是一件以绿色锦缎缝制的华美长袍，坠饰有少量金箔片，在日光下熠熠生辉，更显尊贵。","origin_desc":""},"7028":{"id":7028,"name":"衙役服","type":10,"lv":1,"desc":"","origin_desc":""},"7029":{"id":7029,"name":"未命名","type":10,"lv":1,"desc":"","origin_desc":""},"7030":{"id":7030,"name":"赭色劲装","type":10,"lv":1,"desc":"这是一套通体赭黄的劲装，袖口紧箍，十分适合习武之人出手战斗，腰间两根墨色的带子随风飘荡，还细致地加了几个黄色的小刺绣点缀。大漠黄沙，行走江湖，颇有此地风范。","origin_desc":"十方集布庄购买"},"7031":{"id":7031,"name":"战甲","type":10,"lv":1,"desc":"","origin_desc":""},"7032":{"id":7032,"name":"军服","type":10,"lv":1,"desc":"","origin_desc":""},"7033":{"id":7033,"name":"紫凌衫","type":10,"lv":1,"desc":"这是一套紫色的华衫，修裁得当，装饰也恰到好处，英气十足。","origin_desc":"江紫衣几率掉落"},"7034":{"id":7034,"name":"逸影袍","type":10,"lv":1,"desc":"这是件墨蓝色长袍，穿在身上显得英气勃发。","origin_desc":"洪钧几率掉落"},"7035":{"id":7035,"name":"未命名","type":10,"lv":1,"desc":"这是一套蓝白色的华衫，用上等绸缎制成，上着绣工精巧的云纹，乃是不可多得的精品。","origin_desc":""},"7036":{"id":7036,"name":"星缀华服","type":10,"lv":1,"desc":"这是一件专门为活跃于新马服务器的侠士们专属定制的华服，蔚蓝的底布铺上鹅黄编织，象征庄严的星色边点缀，典雅的气质彰显出非凡的地位。","origin_desc":""},"7037":{"id":7037,"name":"未命名","type":10,"lv":1,"desc":"","origin_desc":""},"7038":{"id":7038,"name":"锦黄袍","type":10,"lv":1,"desc":"这是一套土黄色的锦绣长袍，护肩为小牛皮缝制，柔软舒适，造型也十分美观。","origin_desc":"幽州布庄购买"},"7039":{"id":7039,"name":"青澜衫","type":10,"lv":1,"desc":"这套衣服采用上等面料缝制，又加入跨时代的拼接元素，引领时代潮流，即使过了几千年也不会显得落后。","origin_desc":"幽州布庄购买"},"7040":{"id":7040,"name":"虎沉袍","type":10,"lv":1,"desc":"这是一件公门中人办事所传的袍子，简洁实用，颇具威严，穿上它，江湖黑白两道的人都能给上几分薄面。","origin_desc":"六扇门时装"},"7041":{"id":7041,"name":"飞鸢服","type":10,"lv":1,"desc":"六扇门中高级捕快才能拥有的衣服，为江南御用织造坊统一缝制，虽不是官服，却更胜官服。","origin_desc":"六扇门时装"},"7042":{"id":7042,"name":"旧布袍","type":10,"lv":1,"desc":"这是一套破旧的布袍，上面打满了补丁，衣服也以为洗过多次而褪色泛白。","origin_desc":"陶渊益专属时装"},"7043":{"id":7043,"name":"短布衣","type":10,"lv":1,"desc":"这是一件绿色的短衫布衣，做工较为粗糙，穿在身上平平无奇。","origin_desc":"孟祥专属时装"},"7044":{"id":7044,"name":"紫宸衫","type":10,"lv":1,"desc":"这是一套通体暗紫色的长衫，袖口紧箍，腰带上是简略的花纹，下摆略略透光，随风晃动，利落而不失优雅。","origin_desc":""},"7045":{"id":7045,"name":"聂隐服","type":10,"lv":1,"desc":"拘魂阁顶级杀手均身着此衣收取钱财，定人生死。衣料取西域奇虫所产丝线编制而成，轻薄异常，水火不侵，刀枪不入。最关键的是可吸收光线，让人隐于暗中，不可察觉。","origin_desc":"拘魂阁时装"},"7046":{"id":7046,"name":"飞鱼锦衣","type":10,"lv":1,"desc":"在六扇门中，只有身受皇恩器重的公门捕快才可身着此衣，皇宫绣女用上好的寒蚕丝掺和金丝勾勒飞鱼于此衣上。身披此衣者，深受皇恩，是为天子利刃，可一斩忤逆，代天子行法。","origin_desc":"六扇门时装"},"7047":{"id":7047,"name":"红袍僧服","type":10,"lv":1,"desc":"这是大昭寺僧人日常所穿衣袍，蚕丝缝制，内裹棉花。虽然衣式简单，却有一种庄严，圣洁之感。大昭寺僧人身穿此衣在人世间救苦救难，传播密宗佛法。","origin_desc":"大昭寺时装"},"7048":{"id":7048,"name":"铸剑劲装","type":10,"lv":1,"desc":"这是铸剑山庄庄客所穿的制式衣服，此衣修裁得当，无袖单护肩，护腰为小牛皮所缝制，柔软合身的同时颇具一定防护能力，身着此衣轻便舒适，颇有勇武之气。","origin_desc":"铸剑山庄时装"},"7049":{"id":7049,"name":"游龙长衫","type":10,"lv":1,"desc":"这是一套八卦门专属的游龙长衫，通体墨色，衣襟与下摆边缘镶着墨绿色纹路，绣着不少八卦符文，风一吹便轻轻晃动。","origin_desc":"八卦门时装"},"7050":{"id":7050,"name":"绝尘衫","type":10,"lv":1,"desc":"此衫简约中透着繁复，素色的布料上恰到好处地分布着精美绝伦的刺绣图案，穿在身上如奔逸绝尘一般。","origin_desc":"每日登陆活动获取"},"7051":{"id":7051,"name":"天罗衫","type":10,"lv":1,"desc":"此衫乃是上古天罗教的服饰，以轻如雾谷、薄如蝉翼的纱罗制成的衫子，十分轻盈飘逸。","origin_desc":"元宝商城购买"},"7052":{"id":7052,"name":"玄武袍","type":10,"lv":1,"desc":"据说此袍出自江湖上一位神龙见首不见尾的制衣高人之手，通体藏青，衣袖与下襟处的精妙刺绣合起来刚好是只玄武神兽，乃难得一见的宝衣。","origin_desc":"元宝商城购买"},"7053":{"id":7053,"name":"逍遥衫","type":10,"lv":1,"desc":"“此生逍遥天休","origin_desc":"元宝商城购买"},"7054":{"id":7054,"name":"吉祥衫","type":10,"lv":1,"desc":"这是一件喜庆的红色长衫，领口下襟和袖口处缝制着上好的白狐腋，十分贵气，腰间坠着枚茶绿色的玉佩，能衬得人如独立天地，红火非常。","origin_desc":"2020年春节活动赠送"},"7055":{"id":7055,"name":"鹤氅服","type":10,"lv":1,"desc":"“以鸷毛为衣，谓之鹤氅者，美其名耳。”，披肩好似仙鹤羽毛所做，袖口则为了迎合习武之人做了收紧处理，下襟处是繁复的花纹，腰带上还镶着几处闪亮的金饰。","origin_desc":"2020年国庆累充赠送"},"7056":{"id":7056,"name":"云霞袍","type":10,"lv":1,"desc":"此袍出自一位苏绣大师之手，上好的红色织锦，配以细丝金线镶边刺绣，有如通红的云霞一般，华丽而不失贵气，多受江湖世家人士所喜爱。","origin_desc":"元宝商城购买"},"7057":{"id":7057,"name":"天鸾袍","type":10,"lv":1,"desc":"这是一套利落的暗色长袍，袖口紧箍，衣领直立，做工非常细致，毫无拖沓之感，穿着行走在江湖上，迎面便能给人带来凌厉压迫之感。","origin_desc":"元宝商城购买"},"7058":{"id":7058,"name":"月华长衫","type":10,"lv":1,"desc":"这是一套通体淡黄的长衫，下摆褶褶迎风微动，好似月华流淌，穿在身上舒适轻便，有一股儒雅出尘的气质。","origin_desc":"元宝商城购买"},"7059":{"id":7059,"name":"青花念","type":10,"lv":1,"desc":"采用江南优质丝绸缝制而成的青色长衫，青丝素纱，银针飞线，整件长衫浑然天成，气质出尘。同时在内村与下摆处缀以青花流云，更显卓尔不凡。","origin_desc":"活动专属。台服活动/国服达人活动。"},"7060":{"id":7060,"name":"青羽衫","type":10,"lv":1,"desc":"此衫通体翠绿，由轻盈的烟纱所制，有如逶迤散花的绿叶一般，淡雅中透着几分出尘的意味，穿在身上优雅华贵，甚至有飘飘欲仙之感。","origin_desc":"元宝商城购买"},"7061":{"id":7061,"name":"尼木胡服","type":10,"lv":1,"desc":"这是一套充满了西域特色的胡服，上身紧窄利落，活动便利，袖口肥大，腰带上绣着西域特有的花纹，醒目非常，下摆正循着微风轻轻飘荡。","origin_desc":"拜尼娜专属时装"},"7062":{"id":7062,"name":"莲青长裙","type":10,"lv":1,"desc":"此裙通体淡青，薄纱覆面，用的是上好的青蝉翼作里，胸前与腰间以金丝刺绣，组成了一种玄妙的图纹，似是出自某种势力，神秘非常。","origin_desc":"月蓉专属时装"},"7063":{"id":7063,"name":"浩川长衫","type":10,"lv":1,"desc":"这是一套暗色长衫，重色里衣，浅色外襟，墨色自下摆蔓延而上，利落的腰带自中间截断，有如“挥剑决浮云，诸侯尽西来”一般，浩气凌然。","origin_desc":"李一尘专属时装"},"7064":{"id":7064,"name":"蛟韧劲装","type":10,"lv":1,"desc":"这是一套专为武人所制的劲装，腕口紧箍，腰间以蛟皮做护，下摆两侧各缝制着鳄鱼皮，虽看似简练，实则将所有致命处护住，精妙绝伦。","origin_desc":"商昊乾专属时装"},"7065":{"id":7065,"name":"空凌衫 ","type":10,"lv":1,"desc":"这是一套利落的长衫，淡墨色的内衬，裁剪得十分规整的腰带，袖口是错落的绑带，下襟处绣着繁复的花纹，细细看来，倒像是一副凌空而动的图画了。","origin_desc":"秦无双专属时装"},"7066":{"id":7066,"name":"虚袖披衣","type":10,"lv":1,"desc":"这是一套草原男子常见的服饰，下身宽裙，上身松脱，腰带羊皮所制，上镶稀有宝石。草原男子常身着此衣赤膊而行，展示男儿健壮体魄。","origin_desc":"拓拔浚专属时装"},"7067":{"id":7067,"name":"金缕红衫","type":10,"lv":1,"desc":"此袍由江湖中妙手织女花费七天七夜制成，暗纹精致，以深色绸缎为底，烟纱笼袖，更增添三分娇艳，凡是女子皆会为其心动不已。","origin_desc":"凌烟专属时装"},"7068":{"id":7068,"name":"花千树","type":10,"lv":1,"desc":"“东风夜放花千树。更吹落、星如雨。”喜庆的朱红布料与金边制作，在寒冷的冬天中更显高贵，传闻此身华服仅有江湖上名声显赫的大侠得以所有。","origin_desc":"累充活动获取"},"7069":{"id":7069,"name":"九幽衫","type":10,"lv":1,"desc":"这件衣衫代表着在九幽试炼中出色实力的象征。","origin_desc":"鬼市九幽商店购买"},"7070":{"id":7070,"name":"梅绫衫","type":10,"lv":1,"desc":"此衫乃是用上好的月白纱所制，下襟处用金丝绣着几枝梅花，领口亦十分精致，无一不显示着贵气，远观此衫，亦宛若一副大家的水墨山水画一般。","origin_desc":"春节活动累充赠送"},"7071":{"id":7071,"name":"墨玉轻甲","type":10,"lv":1,"desc":"这是一套墨色的轻甲，短襟窄袖，由上好的乌丝制成，两肩与腰带处镶着银质的装饰物，下摆与袖口处绣着祥云样的图案，穿在身上显得英挺潇洒，意气风发。","origin_desc":"杨延轩专属时装"},"7072":{"id":7072,"name":"孤鸿袄","type":10,"lv":1,"desc":"这是一件用不知名野兽皮毛制成的长袄，穿在身上十分保暖，亦有种野兽的气息，袖口紧箍，腰间是不规整裁切的腰带，缀着几根有碧玉珠子饰链。","origin_desc":"沙孤兰专属时装"},"7073":{"id":7073,"name":"xxx","type":10,"lv":1,"desc":"","origin_desc":"（铁刃备用）"},"7074":{"id":7074,"name":"霜刃袍","type":10,"lv":1,"desc":"这是一身浅蓝色的织锦长袍，下襟与袖口上似有点点寒霜，腰间一根深色的带子紧紧地系着，颈间是保暖的雪绒，整体简洁，行走江湖亦如寒刃出鞘。","origin_desc":"元宝商城购买"},"7075":{"id":7075,"name":"青昱长衫","type":10,"lv":1,"desc":"这是一身淡青色的长衫，下襟由一层层的薄纱相重叠，腰带是特殊裁剪的形状，一块小玉佩垂落下来，远远望去如仙人迎风而立一般。","origin_desc":"元宝商城购买"},"7076":{"id":7076,"name":"九旒澜衫","type":10,"lv":1,"desc":"这是一身华贵的锦衫，藏青色丝绸上衣，腰带以金丝编织，墨色下襟上是银所绣的繁复图案，贵气华丽。据传这种形制最早出自皇家裁缝之手，不知何时流传到了江湖上来。","origin_desc":"2020年五一累充赠送"},"7077":{"id":7077,"name":"黑祁锦衣","type":10,"lv":1,"desc":"这是一身由黑纱红锦与上好的蚕丝所制成的锦衣，左臂处是一个巨大的蝎子状纹身，腰间垂落着两条红绫编织的坠饰，穿在身上霸气非凡。","origin_desc":"奇遇商人出售"},"7078":{"id":7078,"name":"布袋麻衣","type":10,"lv":1,"desc":"这是一套普通的麻布衣，上面缝缝补补打了很多补丁，腰间是一个大布袋，看起来可以装很多东西。","origin_desc":"丁小飞专属时装"},"7079":{"id":7079,"name":"端阳锦服","type":10,"lv":1,"desc":"“端，物初生之题也。”这是一件江南妙手绣娘专门为这五月初五龙飞天之日所制的锦服，据说仲夏端午，苍龙七宿飞升至正南中天，因此穿在身上有祥瑞大吉之意。","origin_desc":"2020年端午累充赠送"},"7080":{"id":7080,"name":"刺绣墨丝衣","type":10,"lv":1,"desc":"这是一套墨色的劲衣，由上好的丝绸制成，做工精良，领口精致，穿在身上有一股爽飒之感。","origin_desc":"桃花专属"},"7081":{"id":7081,"name":"玄羽战袍","type":10,"lv":1,"desc":"这是一套通体墨色的华贵锦服，肩上所披的是江湖上十分罕见的玄鸟黑羽，腰带上镶着一颗巨大的翠绿色玉石，下襟外是掺着金丝的鳄鱼皮，内里是墨色天蚕薄纱，舒适与贵气兼具。","origin_desc":"燕王几率掉落"},"7082":{"id":7082,"name":"浅翡白衫","type":10,"lv":1,"desc":"这是一套出自蜀绣大师之手的长衫，通体淡黄，襟口与下摆以浅绿色点缀，和谐相融。肩颈坠饰与下方繁复的腰带相呼应，十分别致，纷乱中不失美感。","origin_desc":"元宝商城购买"},"7083":{"id":7083,"name":"莲云丝衫","type":10,"lv":1,"desc":"这是一套华贵的长衫，内衬是上好的白绸，用丝线绣着浅粉色的花朵图样，外衫是云纹薄纱所制，下襟铺满了向上渐变的莲花暗纹，穿在身上气质出尘。","origin_desc":"元宝商城购买"},"7084":{"id":7084,"name":"紫绫纱裙","type":10,"lv":1,"desc":"这是一套充满苗疆气息的短裙，有明显的异域特色，风一吹来，纱裙便轻轻飘荡，裙下尽是涟漪。","origin_desc":"巫灵儿专属时装"},"7085":{"id":7085,"name":"朱缎祥云服","type":10,"lv":1,"desc":"这是一套为庆祝烟雨江湖一周年而专门缝制的祥瑞锦服。通体朱红，衣襟处以金丝刺绣，配上狐裘披风，华贵非常，下摆是暗色的祥云图纹，寓指吉庆之事相继而来，生生不息。","origin_desc":"2020周年活动获取"},"7086":{"id":7086,"name":"婵娟锦衫","type":10,"lv":1,"desc":"这套锦衫通体偏灰，但下摆与袖襟处均绣着一轮精致的明月，通体看来，好似皎白的月亮从云雾中升起一般。据说缝制此衫的绣娘正是从「但愿人长久，千里共婵娟」中所得灵感。","origin_desc":"2020年中秋礼盒获取"},"7087":{"id":7087,"name":"黑凰玄衫","type":10,"lv":1,"desc":"这是一套暗色的玄衫，内里是由藏青色的上好丝绸所制，胸襟上是古朴的中国式纽扣结，腰间一根成色非凡的腰带，下面的坠饰微微晃动，乃是一套上乘的衣饰。","origin_desc":"夜无幽专属时装"},"7088":{"id":7088,"name":"断尘道袍","type":10,"lv":1,"desc":"这是一套暗色的道袍，内衬偏灰，衣襟与袖口处以深蓝点缀，多了几分灵动，最外是黑色薄纱材质的外套，有保藏乾坤，隔断凡尘之意，以示潇散。","origin_desc":"月蓉专属时装"},"7089":{"id":7089,"name":"如意长袍","type":10,"lv":1,"desc":"这是一套暗色的如意长袍，内衬是饱满的火红色，金色的碎块图案在上半身点缀，显得喜庆富贵却又毫不张扬。","origin_desc":""},"7090":{"id":7090,"name":"金丝雪锦衫","type":10,"lv":1,"desc":"这是一套非常华丽的冬季锦衫，乃是用绝佳的天山冰蚕丝所织成，下襟处是用金丝绣制的繁复刺绣花纹，雪白的狐裘制成了披风，保暖，华丽，矜贵。","origin_desc":"2021新年累充"},"7091":{"id":7091,"name":"乌鎏锦衫","type":10,"lv":1,"desc":"这是一身充满贵气的暗色长衫，襟口及下摆处的花纹乃是用上好的金线所绣制，腰间缀着金铃铛样式的挂坠，远远望去，在人群中醒目非常。","origin_desc":"积分转盘获取"},"7092":{"id":7092,"name":"丰岁锦衫","type":10,"lv":1,"desc":"这是一套金灿灿的华贵锦衫，乃江湖顶级织造专为歌颂伟大的劳动者而制作，下摆处用金丝绣着丰收的稻米图样，预示丰收之年。劳动者最光荣，穿上它，亦能给自己无限动力。","origin_desc":"2021五一累充赠送"},"7093":{"id":7093,"name":"素罗僧衣","type":10,"lv":1,"desc":"这是一套有些陈旧的黄褐色僧衣，下襟处因多次清洗而有些破损和褪色，腰腿部的绑带也破破烂烂，沾了不少污渍。","origin_desc":"火工老僧专属时装"},"7094":{"id":7094,"name":"赤焰袍","type":10,"lv":1,"desc":"这是一件通体赤红的长袍，腕口紧箍，腰间配有银线编制的细长流苏，为整体增添一份灵动，穿此长袍行走江湖，给人以杀伐果决之感。","origin_desc":"元宝商城购买"},"7095":{"id":7095,"name":"五黄锦衫","type":10,"lv":1,"desc":"“五月五，五黄三白过端午”，这是一套华贵的淡黄锦衫，乃蜀中绣娘专为仲夏端午所制，通体轻盈，不规则的下摆与腰间丝带随风而动，隐隐透着贵气。","origin_desc":"2021端午活动"},"7096":{"id":7096,"name":"紫鸢锦衫","type":10,"lv":1,"desc":"此锦衫裁剪考究，衣领直立，下摆飘逸。衣身白紫相间，衣襟右衽，犹如白袍之上攀附朵朵紫色鸢尾，穿上此衫为人增添一分绝世出尘之感。","origin_desc":"元宝商城购买"},"7097":{"id":7097,"name":"遇仙袍","type":10,"lv":1,"desc":"这是桃花坞绣娘缝制的粉色华衣，集杭绣、苏绣之大成，装缀细致，面料舒适，颜色如同四月芬芳的桃花，褶子也似晴日的飘飘云彩。","origin_desc":"桃花坞专属时装"},"7098":{"id":7098,"name":"乞丐服","type":10,"lv":1,"desc":"这是一身破烂的乞丐服，到处都是脏兮兮的灰尘和补丁，靠近后还能闻到阵阵恶臭味。","origin_desc":"丐武聖专属时装"},"7099":{"id":7099,"name":"云锦翠纱裙","type":10,"lv":1,"desc":"这是一套通体翠绿的华贵纱裙，布料之间有丝丝金线点缀，袖口处是透明的薄纱，腰上缀着一个精巧的金制小物件，随风而动。","origin_desc":"萧佩吟专属时装"},"7100":{"id":7100,"name":"金缕云陇衫","type":10,"lv":1,"desc":"这是一套金丝与锦绣所制成的华贵锦衫，薄如蝉翼，下摆处的花纹如云烟一般向上扩散，襟口处以细金丝缝制，穿在身上贵气非常，飘飘若仙。","origin_desc":"2021周年活动获取"},"7111":{"id":7111,"name":"粉绒蝶衣","type":10,"lv":1,"desc":"这是一套粉色薄绒制成的长衫，略微素雅，上衣胸口处绣着两只若隐若现的蝴蝶翩然起舞，平添了几分生气。","origin_desc":"2021元宝商城购买"},"7112":{"id":7112,"name":"侠隐劲装","type":10,"lv":1,"desc":"纯黑的革质轻甲，为了不妨碍四肢行动，仅覆盖了体干的部分。","origin_desc":"净师傅专属时装"},"7113":{"id":7113,"name":"墨玄锦衣","type":10,"lv":1,"desc":"这是一套通体玄黑色的锦衫，腰间还附赠有一把金色匕首，配上干净利落的袖口与长长的下摆显得飒爽英姿，任是何人见到想来都会称赞一句俊逸非凡。","origin_desc":"元宝商城购买"},"7114":{"id":7114,"name":"绛红华服","type":10,"lv":1,"desc":"这是一套穿在身上就能让人感受到热闹氛围的华服，通体红色不仅显得喜庆祥和、生生不息，据说更有着驱祟镇邪的效果。","origin_desc":"元宝商城购买"},"7115":{"id":7115,"name":"雨杏锦衣","type":10,"lv":1,"desc":"“杏雨沾罗袖，柳云迷画船”，若是见到身穿此衣者，便是身处严冬亦会不自觉得联想到春日时所降的杏花雨，一股暖意油然而生。","origin_desc":"2022年元宝礼盒"},"7116":{"id":7116,"name":"桃绒雪衣","type":10,"lv":1,"desc":"这是一件整体色调偏粉色的长衣，不仅做工精致面料舒适，保暖性也十分令人满意，是侠士们抵御寒冬的不二之选！","origin_desc":"2022年新春庙会获取"},"7117":{"id":7117,"name":"霜华长衫","type":10,"lv":1,"desc":"这是一袭设计十分考究的长衫，光是摆放在一旁便让人觉得卓尔不群，而身着此衣者有如傲雪寒梅，气质非凡。","origin_desc":"2022年新春堆雪人奖励"},"7118":{"id":7118,"name":"荡岳长衫","type":10,"lv":1,"desc":"这是一套墨色长衫，暗红里衣，玄色外襟，黑色自下摆蔓延而上，利落的腰带自中间截断，有如“会当凌绝顶，一览众山小”一般，豪气干云。","origin_desc":"杜月寒专属时装"},"7119":{"id":7119,"name":"仿.侠隐劲装","type":10,"lv":1,"desc":"这件衣服的来源不可考，传闻是仿制一名来自侠隐阁的女高手身穿的衣服所制，不妨碍四肢行动的设计。","origin_desc":"净仿制面具"},"7120":{"id":7120,"name":"朱邪礼甲","type":10,"lv":1,"desc":"  朱邪霸主赠与你之物，本是朱邪氏军将于特定场合所穿之礼甲，故外形与霸主所着之甲极其相似，但材质却有极大不同。","origin_desc":"霸者斗宴几率掉落"},"7121":{"id":7121,"name":"沧溟玉波","type":10,"lv":1,"desc":"纯白衣裳随风拂摆，折出烁烁微光，宛若轻波荡漾，泛在眸中。","origin_desc":"聚到礼包"},"7122":{"id":7122,"name":"貂裘","type":10,"lv":1,"desc":"以貂的皮毛做成的衣物，非显贵之人难求一件，着之将无畏风雪，傲视严寒。","origin_desc":"空绝谷专属"},"7123":{"id":7123,"name":"墨赭衫","type":10,"lv":1,"desc":"这是一套暗色的玄衫，由上好的绸缎所制，穿在身上十分轻盈灵动，非常适合出入江湖中的各色场合。","origin_desc":"元宝商城购买"},"7124":{"id":7124,"name":"紫微锦衫","type":10,"lv":1,"desc":"“蒙茸曲径紫薇花，几载藤萝巧蔽遮。”，此锦衫考究出尘，由江南上好的云锦所制，锦纹绚丽精致，似是某种玄妙图案加身，九紫元灵，气运傍身。","origin_desc":"2022年五一累充赠送"},"7125":{"id":7125,"name":"霸世尊者袍","type":10,"lv":1,"desc":"第二届比武大会侠客级的纪念服装，唯有攻无不克的英雄才能获得，穿上后霸气外露，魄力十足。","origin_desc":"2022渠道比赛奖励"},"7126":{"id":7126,"name":"战神降世衫","type":10,"lv":1,"desc":"第二届比武大会宗师级的纪念服装，能够穿上这套服装的人在战场上永不屈服、万夫莫敌，世人通称—战神。","origin_desc":"2022渠道比赛奖励"},"7127":{"id":7127,"name":"江汉袍","type":10,"lv":1,"desc":"这是一套利落的玄色劲装，服帖利落，给人以冷硬之感，那几抹暗红似乎是鲜血凝固而成，透着令人胆寒的红光。","origin_desc":"薛龙城专属时装"},"7128":{"id":7128,"name":"竹芒衫","type":10,"lv":1,"desc":"“竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。”蓑衣轻便，可遮风避雨，穿者潇洒自如，亦不惧旁人，不畏俗世。","origin_desc":"如梦似幻成就奖励"},"7129":{"id":7129,"name":"任平生","type":10,"lv":1,"desc":"“一蓑烟雨任平生”，这是一件专门为活跃于烟雨江湖的侠士们所订制的周年庆纪念服装，潇洒的水墨设计，正如同将侠士们游历江湖的痕迹织入衣裳，能穿戴此装的皆为江湖上侠气凛然的大侠。","origin_desc":"2022海外渠道周年活动"},"7130":{"id":7130,"name":"碧纨萦丝衫","type":10,"lv":1,"desc":"“端午临中夏，时清日复长”，此套淡绿锦衫轻盈华贵，腰间是粽叶形状的苏绣装饰，下摆层层叠叠随风而动，透着夏日的清爽气息。","origin_desc":"2022年端午活动"},"7131":{"id":7131,"name":"夜鎏金","type":10,"lv":1,"desc":"这是一件极为气派的袍子，淡白里衣，墨色外襟，加之又有红色流苏点缀，四色相融，如同夜间飞行的流萤，尽显飒爽英姿。","origin_desc":"元宝商城购买"},"7132":{"id":7132,"name":"金缕织锦衣","type":10,"lv":1,"desc":"这是一件充满了异域风情的袍子，金边白底，光彩照人，腰间还饰有整齐的金色流苏，好似展翅的凤凰，雍容华贵。","origin_desc":"元宝商城购买"},"7133":{"id":7133,"name":"纤云弄巧","type":10,"lv":1,"desc":"“纤云弄巧，飞星传恨。金风玉露一相逢，便胜却人间无数”。七夕的华美长袍上，印满了向往爱情的喜鹊，它们在星河中奋力飞舞，搭建起了一座璀璨的鹊桥，为每对恋人许下最美好的心愿：愿天下有情人终成眷属。","origin_desc":"2022七夕活动获取"},"7134":{"id":7134,"name":"九霄静月","type":10,"lv":1,"desc":"“暑退九霄净，秋澄万景清。”此衫以暗色为基调，辅以银色丝线为刺绣，状若云烟，腰间挂坠似一轮圆月，行动时微微摆动，穿在身上气质非凡。","origin_desc":"2022中秋活动获取"},"7135":{"id":7135,"name":"墨染锦衫","type":10,"lv":1,"desc":"这是一件极富有侠气的锦衫，灰墨相间，衣襟边上有着金边点缀，为了江湖上的侠客特别打造，尽显侠士的仗义优雅。","origin_desc":"2022年渠道常规"},"7136":{"id":7136,"name":"银鸾睒光","type":10,"lv":1,"desc":"“头玉硗硗眉刷翠，银鸾睒光踏半臂”西域半臂服在夏日一直备受人们喜爱。此衣以银丝织成，辅以鲜艳夺目的联珠兽纹锦，满是异域风情，华美无比。","origin_desc":"2022周年累充赠送"},"7137":{"id":7137,"name":"沧海劲装","type":10,"lv":1,"desc":"这是一件天蓝色的劲装，面料如丝般柔顺，薄如蝉翼，轻若无物，仿佛身处大海之中，脚踏海浪前行。夏天就是要到海边才过瘾啊！","origin_desc":"2022周年免费"},"7138":{"id":7138,"name":"阿煤偶服","type":10,"lv":1,"desc":"这是一套毛绒绒的阿煤偶服，乃是熊熊以暗夜守护者煤球为原型所做。\\n#a10000#【租期남은：#a10000#cloth_7138_zu#a10000#天】","origin_desc":"2022周年偶服"},"7140":{"id":7140,"name":"月轮倩影","type":10,"lv":1,"desc":"这套服装以浅色为主基调，部分地方用金丝点缀，设计充满异域特色，素雅中透着一股难言的高贵。","origin_desc":"拜妮娜专属时装"},"7141":{"id":7141,"name":"天刀无双","type":11,"lv":1,"desc":"这是一方刻着“天刀无双”四个大字的红色头巾，由天刀门掌门之女楚嫣然亲手缝制。传说在佩戴时高喊“天刀无双”，身体便会充满勇气。","origin_desc":"2022周年任务"},"7142":{"id":7142,"name":"旃檀锦服","type":10,"lv":1,"desc":"“飞花檐卜旃檀香”，旃檀锦服低调奢华，暗色的华贵布料配上金丝织绣，穿在身上气质出尘。","origin_desc":"2023年元旦活动"},"7143":{"id":7143,"name":"傲雪红梅","type":10,"lv":1,"desc":"这是一套通体红色的锦服，下襟处绣着几枝开得正旺的梅花，如迎风雪而立，艳丽而娇美，穿在身上气质非凡。","origin_desc":"2023年春节活动"},"7144":{"id":7144,"name":"大漠夜行","type":10,"lv":1,"desc":"这是一件朴素的袍子，由西域特有的黑锦所织，可以很好地抵御大漠风沙。","origin_desc":"碧游教-揽月婆婆掉落"},"7145":{"id":7145,"name":"彩翎苗衣","type":10,"lv":1,"desc":"这是用锦鸡羽毛所制羽衣，样式参考南岭苗族服饰，底为蜡染湛蓝，纹饰以苗绣为主，鲜丽瞩目，色彩夺目，令人观之赏心悦目。","origin_desc":"家园制作"},"7146":{"id":7146,"name":"靛青棉袍","type":10,"lv":1,"desc":"这是用羊毛制成的棉袍，蜡染棉布包裹紧密羊毛棉花，在袖口领口的位置加饰羊毛，保暖的同时提升穿戴者气质。","origin_desc":"家园制作"},"7147":{"id":7147,"name":"天工长衫","type":10,"lv":1,"desc":"这是一套集艺术与实用为一体的大成时装，在设计之初巧妙地把机关术融入进了服饰中，腰间的百宝袋亦可携带诸多工具，适合穿着在各种环境下进行创作。","origin_desc":"参与创作者活动获取"},"7148":{"id":7148,"name":"青瓷岚衫","type":10,"lv":1,"desc":"这套服装颜色以白底蓝色花纹为主基调，在视觉上给人一种清爽淡雅的感觉，素面无华，犹如清水出芙蓉，穿上便好似点缀了一季春色。","origin_desc":"南知意专属时装"},"7149":{"id":7149,"name":"天青白釉裙","type":10,"lv":1,"desc":"上衣呈白色，袖子宽大，迎风飒飒，腰身紧收，下身是一席淡蓝色的长裙，针脚细腻，绣线泛着丝丝光华。","origin_desc":"南知意伙伴售卖活动时装"},"7150":{"id":7150,"name":"雪绒锦服","type":10,"lv":1,"desc":"这是一套通体雪白，点缀着明艳红色的锦服，襟前与袖口是厚厚的绒布，下摆处是金丝织绣暗纹，保暖而华贵。","origin_desc":"元宝商城购买"},"7151":{"id":7151,"name":"织金紫绡衣","type":10,"lv":1,"desc":"这是一套仿照西域服饰改制而成的华衣，紫绢为主，织金为辅，巧手编织的腰带用以收束腰身，展现江湖儿女的身手利落。衣摆铺以金线刺绣，举手投足之间，宛若流星烁然。","origin_desc":"活动获取"},"7152":{"id":7152,"name":"鱼戏莲","type":10,"lv":1,"desc":"“小园台榭远池波，鱼戏动新荷。”池边赏荷时，见锦鲤在荷叶底下游动，湖面层层莲瓣与湖底灵动尾鳍相映成趣。于是乎杭州绣娘便将此景裁成衣裳，寓意连年有余，吉祥巧妙。","origin_desc":"活动获取"},"7153":{"id":7153,"name":"玄光战袍","type":10,"lv":1,"desc":"这是一套用蓝、玄二色锦缎制成的华贵锦服，更配有披风、披膊、护臂作护身之用。蓝缎绣银花，玄缎缀钢星，即使身在暗处仍见银光流溢，更胜白袍小将的英姿飒爽。","origin_desc":"活动获取"},"7154":{"id":7154,"name":"残兵盔甲","type":10,"lv":1,"desc":"这是一套轻便护甲，内层以棉布保暖，外层以皮革护体，配有护膝和红色布帛，穿着这套护甲能使人更觉朝气蓬勃。","origin_desc":"小孟专属外装。"},"7155":{"id":7155,"name":"残兵套装","type":10,"lv":1,"desc":"这是一套轻便护甲，内层以棉布保暖，外层以皮革护体，再披一方红色布帛，穿着这套护甲能使人更觉朝气蓬勃。","origin_desc":"小孟的同款外装。"},"7156":{"id":7156,"name":"胡璇飞舞","type":10,"lv":1,"desc":"这是一套以丝绸制成的舞衣，色彩淡雅别致，樱花般的粉嫩衬托出舞者的娇俏可人，金线缝边，再配搭流苏宝石作点缀，舞蹈时更添动感。","origin_desc":"火凤燎原限时联动累充活动"},"7157":{"id":7157,"name":"出人杰","type":10,"lv":1,"desc":"这是一套以玄鸦之色为基调，辅以绛色锦缎制成的华美衣裳。缎面以金银双线绣祥瑞，外罩鲛绡褙子，肩上搭配千金裘。使衣袍优雅不失精致，贵气天成。","origin_desc":"凌云试剑活动"},"7158":{"id":7158,"name":"绮云紫霞衣","type":10,"lv":1,"desc":"「开缄日映晚霞","origin_desc":""},"7159":{"id":7159,"name":"云岚纱衣","type":10,"lv":1,"desc":"这是一件绣娘巧手制成的纱裙，带有暗纹的天蓝色锦缎为里衣，外缝轻薄的纱布层层堆叠，仿若白云朵朵飘浮蓝天之中，清新自然的感觉铺面而来。","origin_desc":""},"7160":{"id":7160,"name":"龙日飞云","type":10,"lv":1,"desc":"这是一套暗紫纹金丝配貂绒的华丽锦服，穿在身上贵气非常，远远望去，宛若一条游龙盘旋颈间，即将一飞冲天一般。","origin_desc":"来自2023年端午累充活动"},"7161":{"id":7161,"name":"紫华念雪","type":10,"lv":1,"desc":"这是一套设计精美的侠装，衣服上有着由紫金刺绣而成的神秘花纹，散发一种华贵气息，凸显拥有者身居高位。为江湖某势力阁主所拥有。","origin_desc":"来自苏念雪"},"7162":{"id":7162,"name":"青仙如意","type":10,"lv":1,"desc":"此衣服由薄纱与锦绣所制成，相传此衣服为感谢江湖中常常救助百姓的妙手神医而制作。穿在身上让人感觉犹如神仙下凡。","origin_desc":"来自柳如意"},"7163":{"id":7163,"name":"青鸟歌浪","type":10,"lv":1,"desc":"这是一袭华美的袍裳，轻盈飘逸。衣身如流云倩影，微风吹拂之时，就犹如碧海蓝天之下，于浪花中翩跹的飞鸟。","origin_desc":""},"7165":{"id":7165,"name":"斗牛服","type":10,"lv":1,"desc":"这是大内御用裁缝缝制的御赐官服，补子乃蟒首牛角，头上双角向下弯曲如牛角状，一般为立有功劳，方得天子赐服，在官场中是极为罕见的殊荣。","origin_desc":"厂狱章廷几率掉落"},"7166":{"id":7166,"name":"九袋破衫","type":10,"lv":1,"desc":"铁丐洪芝仙赠予的九袋破衫，为百布缝纳，前后栓挂九个布袋为饰。传言身穿此袍能受天下乞丐相护，传闻是奇人庄庄主信物之一。","origin_desc":"厂狱洪芝仙赠予"},"7167":{"id":7167,"name":"青莲锦衫","type":10,"lv":1,"desc":"这是一套如孔雀石般的绿色锦衫，腰封墨绿，逐渐向下襟处扩散开来，如墨在水中晕染开来一般，十分好看。","origin_desc":"2023年活动获取"},"7168":{"id":7168,"name":"梅雪织锦","type":10,"lv":1,"desc":"这是一套绣娘参照红梅点雪裁制而成的锦衣，锦缎上绣有点点红梅，远看似有落花满载衣襟，当真是风流蕴藉，仿若神仙中人。","origin_desc":""},"7169":{"id":7169,"name":"日月凌空","type":10,"lv":1,"desc":"诸葛长空珍藏许久的华服，衣服由丝锦所制，装饰皆为黄金所雕，名贵异常；诸葛长空平日从不着此衣，只待大业将成之际，才愿穿上这日月凌空袍...","origin_desc":"副本：诸葛长空"},"7170":{"id":7170,"name":"青花吟","type":11,"lv":1,"desc":"这是一个印有青花图案的精致发簪，狂风卷珠帘，青花映朝霞。戴上后，还会时不时的发出阵阵空灵的清响。","origin_desc":"来自运营活动-达人奖励"},"7171":{"id":7171,"name":"红鸾霞帔","type":10,"lv":1,"desc":"“桃之夭","origin_desc":"商场时装"},"7172":{"id":7172,"name":"玄墨锦服","type":10,"lv":1,"desc":"这是一套缀着不少珠宝配饰的墨色华服，襟口与裙摆都以金丝缝制，腰带上的翡玉在阳光照射下时不时闪着光，富丽堂皇的又生人勿近的模样。","origin_desc":"白鹭专属时装"},"7173":{"id":7173,"name":"龙鳞铠甲","type":10,"lv":1,"desc":"「龙有逆鳞，触之必怒。」绣娘仿龙鳞的形态精心打造而成的甲片，每片龙鳞之间以银色的丝线缝合，牢固而灵活。襟外则以锦缎缝制，绣金线龙纹，坠白玉飘带，凛冽风姿中增添华贵和飘逸。","origin_desc":"2024活动获取"},"7175":{"id":7175,"name":"朱锦袍","type":10,"lv":1,"desc":"这是一套朱红的锦服，厚厚的棉绒十分保暖，穿在身上，远远望去是一片惹眼的火红，看着便让人觉得喜气洋洋。","origin_desc":""},"7176":{"id":7176,"name":"飞雪冬裘","type":10,"lv":1,"desc":"这是一套薄蓝色的冬衣，针脚细密，做工考究。披风毛领厚重抗寒，腰带、后裾皆有狐绒缘边，内外两层，窄袖收腰，剪裁得体。","origin_desc":"2024活动获取"},"7177":{"id":7177,"name":"寒山劲装","type":10,"lv":1,"desc":"这是一套干练的劲装。内里右衽素白短衫，外罩翻领云肩马甲，上有银丝暗纹，下为墨色平裾宽裳。一身行头颇有飒爽游侠之风。","origin_desc":"2024活动获取"},"7178":{"id":7178,"name":"羔皮宽袍","type":10,"lv":1,"desc":"这是一件以羔羊皮毛为内里的宽袍，外襟上缝制红色、黄色、棕色的绒条作为装饰，既能抵御雪原苦寒之地的冷气，又方便行动，简洁美观。","origin_desc":"雪原-小势力商店购买"},"7179":{"id":7179,"name":"焰阳缎袍","type":10,"lv":1,"desc":"这是一套来自雪山深远处的精美华服，厚实的牦牛皮覆上缎面，外罩毛皮缝制的带绒外襟，下摆上绣着如同阳焰般火热的纹饰，雍容华贵又令人顿生暖意。","origin_desc":"24年春节商城"},"7180":{"id":7180,"name":"赤阳破夜","type":10,"lv":1,"desc":"这是一套以织金黑锦缎裁制而成的华贵衣袍，辅以赤红的绢纱点缀暗色，仿若日出破夜时的夺目璀璨，袖口衣摆处皆有金线綉金乌，剪裁利落又不失贵气，以彰显一方豪杰的从容气派。","origin_desc":"累充活动获取"},"7181":{"id":7181,"name":"春华莺歌","type":10,"lv":1,"desc":"「浣纱弄碧水，自与清波闲。」这是一条来自江南织造坊的素色纱衣，以白纱为底，缀金丝飞花，如同一缕独属于暮春的清香。","origin_desc":"24清明节商场"},"7182":{"id":7182,"name":"翠林银鹊衫","type":10,"lv":1,"desc":"这是一件极具特色的精美华服，笼袖罩身，腰缠翠带，再搭配随着裙摆晃动而时不时发出空灵碎响的银珠挂坠，让整件衣服显的轻盈干练，卓尔不凡。着此衣行走，就好似一只灵巧可爱的银鹊在林中穿行。","origin_desc":"累充活动获取"},"7183":{"id":7183,"name":"风暖瑶芳","type":10,"lv":1,"desc":"这是一套绣娘参照了中原地区的紫云花海裁制而成的锦衣。淡紫色的衣摆缀以纯白花蕾，意为“群星落于花海，余梦一浪瑶白”。身着此衣而行，举手投足间周身幽香四溢，卉兰成双。","origin_desc":"24五一3K"},"7184":{"id":7184,"name":"月河忆","type":10,"lv":1,"desc":"这是一条出处不明的散花裙。芳草伴青山，云影入湖心，水蓝色的衣摆绣着寒梅朵朵，腰间饰以黄花绸带，仿佛寄托着无限思念与哀愁。是小雪最为喜爱的衣着之一。","origin_desc":"于小雪专属时装"},"7185":{"id":7185,"name":"暮夕红雪","type":10,"lv":1,"desc":"这是一套适合轻便行动的劲装。成衣以蜀绣绣法整织而成，严谨的针法与灵活走线完美结合，于绸缎之上描绘出精致的焰纹。远观时，宛如一片红雪入世，飘忽若神。","origin_desc":""},"7186":{"id":7186,"name":"端阳衔锦","type":10,"lv":1,"desc":"岁长蒲艾绿，入梦到端阳。这是为了纪念端午佳节盛典而制作的华服。鲜艳明亮的绸缎轻缠臂弯，细葛精致，绫罗飘逸，艳丽典雅，而腰间悬挂的五色绳则以与众不同的造型烘托出节日气氛，更显一种高级雅致的意境美。","origin_desc":"24端午3K"},"7187":{"id":7187,"name":"夏荷愿","type":10,"lv":1,"desc":"这是一条出自蜀地的丝质长裙，全衣以独特的针法一体而成，并在制作时辅以熏香，入手顺滑柔软，余香四溢，让人不由自主的便沉浸于初夏那阵阵微风中。据说身着此衣后，能感受到一股别样的灵动，行走时如同御风而行。","origin_desc":"2024于小雪联动3K"},"7188":{"id":7188,"name":"羽王甲","type":10,"lv":1,"desc":"此战甲是羽王为表彰善战之士，亲自督造的玄铁战甲，黑片为羽，金红为带，喻为天下羽翼，庇护万民平安。此战甲裙摆不起眼的位置锐利雕刻着一句话：赠吾弟敬白","origin_desc":"闻香教-陈敬白"},"7189":{"id":7189,"name":"奇人装","type":10,"lv":1,"desc":"奇人非乞人，奇人要不羁之象，非不自爱。奇人要有自在之感，非懒散不事。此乃奇人装，身着此衣，当常念天下兴亡，匹夫有责。","origin_desc":"奇人庄小势力"},"7190":{"id":7190,"name":"战国袍","type":10,"lv":1,"desc":"河间古为燕赵之地，自古多豪侠义士，民风彪悍自由，任侠遍地。因此河间游侠常仿古人穿着，其中以精美得体的战国袍传播最为广泛。","origin_desc":"2024周年庆礼包"},"7191":{"id":7191,"name":"莲花宝衣","type":10,"lv":1,"desc":"此宝衣华贵白绸布为底，淡纹金莲，边袖封口处以粉金相间的丝线缜密收口。缀金丝飞花如云如雾，是一件不可多得的宝贵法衣。","origin_desc":"闻香教-王麟"},"7192":{"id":7192,"name":"梦千年","type":10,"lv":1,"desc":"一朝所愿，刹那千年。这是一件为七夕佳节特制的华服。整衣以轻薄柔软的绸缎为底，辅以赤霞绸缎点缀腰间，更显佳人风姿绰约。淡墨外衫入手微凉，如同夏夜中的那一缕情思，润人心脾。","origin_desc":"24七夕商场"},"7193":{"id":7193,"name":"玉兔偶服","type":10,"lv":1,"desc":"这是一套毛绒绒的玉兔偶服，乃是以中秋佳节小玉兔为灵感所制作。\\n#a10000#【租期남은：#a10000#cloth_7193_zu#a10000#天】","origin_desc":""},"7194":{"id":7194,"name":"云褛衫","type":10,"lv":1,"desc":"五载江湖梦，共赴侠路情。这是一件为纪念五周年庆典而制作的长衫。素色外衣搭配碧穹衣带，于走线处缝以繁复的云纹，让整衣看起来清新雅致，潇洒异常不失隐隐贵气。","origin_desc":"24周年活动"},"7195":{"id":7195,"name":"青墨玄霞","type":10,"lv":1,"desc":"古有云，墨光绕笔飞玄霞。成衣匠用巧手将余晖落尽，海天一色的景象融入了该华服之中。全衣以轻薄透气的特殊绸缎制作而成，点点星光缀于流光衣摆之上，极具美感。","origin_desc":"24周年活动"},"7196":{"id":7196,"name":"漂泊客","type":10,"lv":1,"desc":"涉水跋山，驰南走北。这是一套粗麻缝制而成的行装。开襟马甲，裤筒宽大，披风覆肩，便于行动的同时也可抵御风沙。虽略有朴素简陋，却是李大吉惯穿的衣物。","origin_desc":"李大吉专属"},"7197":{"id":7197,"name":"丹心玄甲","type":10,"lv":1,"desc":"这是一套来自边境的盔甲，胸前覆甲黑金交错，肩甲以兽首为饰，取勇武之意。腰间则系有红绳，配以同色披风，增添了一抹鲜明的色彩，行动如风。这套盔甲不仅是战士的保护，更是勇气与荣耀的象征。","origin_desc":""},"7198":{"id":7198,"name":"秋霜夜锦","type":10,"lv":1,"desc":"此衫堪称典雅之极，以玄黑为底，映衬金黄枫叶之纹，犹如一袭秋夜星光。其中长衫修身，袖口微敞，恰到好处地展现了含蓄而不失凌厉之气。","origin_desc":"元宝商城购买"},"7199":{"id":7199,"name":"翠羽春晖","type":10,"lv":1,"desc":"此衫以碧绿为底，嫩彩与珍珠白点缀，如新芽交织晨曦。衣身点缀羽毛与新叶、花蕾纹样，袖摆缀翠绿流纱，随风摇曳时灵动非凡、清新雅致。","origin_desc":"元宝商城购买"},"7200":{"id":7200,"name":"麻布头带","type":11,"lv":1,"desc":"这是一块普通的麻布，裹在头上就成了头巾。","origin_desc":"南阳野怪几率掉落"},"7201":{"id":7201,"name":"破斗笠","type":11,"lv":1,"desc":"这虽然只是一顶破斗笠，但是也正因为它破，所以才显得更有韵味，戴上之后显得更像是一位高手。","origin_desc":"南阳野怪几率掉落"},"7202":{"id":7202,"name":"小二帽","type":11,"lv":1,"desc":"这是一个普通的麻布帽子，一般客栈的店小二戴着这种帽子。","origin_desc":"可以找小二要试试"},"7203":{"id":7203,"name":"隐士帽","type":11,"lv":1,"desc":"这是一顶隐士帽，但凡是私塾先生，或是官府幕僚都会戴着这顶帽子。","origin_desc":"姑苏布庄购买"},"7204":{"id":7204,"name":"侠士冠","type":11,"lv":1,"desc":"这是一个由江南绸料制成的头冠，通体蓝绸，十分轻巧，常被用于束发。","origin_desc":"洛阳布庄购买"},"7205":{"id":7205,"name":"儒士巾","type":11,"lv":1,"desc":"四方平直，巾式较高，并有两带垂于脑后，飘垂为饰，为儒生及处士所喜爱。","origin_desc":"杭州布庄购买"},"7206":{"id":7206,"name":"包头巾","type":11,"lv":1,"desc":"这是一个由普通毛料制成的包头巾，大漠中的马匪经常用来挡沙御寒。","origin_desc":"苍狼马匪几率掉落"},"7207":{"id":7207,"name":"蒙面巾","type":12,"lv":1,"desc":"这是一块黑色的蒙面巾，将蒙面巾遮在脸上之后，不管是谁也无法将你认出来。","origin_desc":"拘魂阁专属"},"7208":{"id":7208,"name":"青竹笠","type":11,"lv":1,"desc":"这是一个由青竹制成的斗笠，凌霜傲雪，挡风避阳，颇受年轻侠士的喜爱。","origin_desc":"凤鸣集布庄购买"},"7209":{"id":7209,"name":"修罗面具","type":12,"lv":1,"desc":"这是一个可怖的修罗面具，据说是从魔教内部流传出来的，隐隐散发着一阵阵的死气。","origin_desc":"鬼市购买"},"7210":{"id":7210,"name":"虎皮帽","type":11,"lv":1,"desc":"整个头冠宛若一只仰天长啸的猛虎，气势非凡，能够抵挡得住江湖上前十高手的致命一击。","origin_desc":"成都布庄购买"},"7211":{"id":7211,"name":"绯红头带","type":11,"lv":1,"desc":"这是一条绯色头带，中间镶着一块宝玉。","origin_desc":"凤鸣集布庄购买"},"7212":{"id":7212,"name":"鎏金锦冠","type":11,"lv":1,"desc":"这是一个由鎏金制成的头冠，暗金的色调显得雍容华贵，正中间镶嵌着一颗红宝石，坚硬的材质使其能挡下不少攻击。","origin_desc":"铁刃门几率掉落"},"7213":{"id":7213,"name":"青云冠","type":11,"lv":1,"desc":"这顶头冠一般修道之人常会佩戴。","origin_desc":""},"7214":{"id":7214,"name":"虎溪冠","type":11,"lv":1,"desc":"“几度南山不得归，虎溪相送迹以已归”，据传此冠乃是隐居虎溪的一位高人赠送给友人的临别礼物。","origin_desc":"塞北获取"},"7215":{"id":7215,"name":"啸天冠","type":11,"lv":1,"desc":"这是一个自带威严之气的头冠，非普通人所能佩戴，只有武学达到相当境界才不会被它的气势所掩盖。","origin_desc":"帮会成就"},"7216":{"id":7216,"name":"荆花簪","type":11,"lv":1,"desc":"这是一个精致小巧的荆花簪，出自一位江南的巧妇之手，据说是依荆花之形而制，尾端有细细的流苏垂下，更显温润。","origin_desc":"洛阳布庄购买"},"7217":{"id":7217,"name":"双玉钗","type":11,"lv":1,"desc":"这是一根平常妇人所佩戴的头钗，尾端镶着两枚由玉石雕琢而成的小花，十分相得益彰，同时也颇受江湖女子喜爱。","origin_desc":"杭州布庄购买"},"7218":{"id":7218,"name":"眉心坠","type":11,"lv":1,"desc":"这根额坠由金丝串成，正中间垂落着一块成色极佳的墨绿松石，戴在额上使眉心盈然如水，清雅夺目。","origin_desc":"泉州布庄购买"},"7219":{"id":7219,"name":"银月额坠","type":11,"lv":1,"desc":"这根额坠由江湖中上好的纯银精心雕琢而成，连在一起宛若散发着幽幽光亮的新月，戴在头上显得优雅又华贵。","origin_desc":"2020周年中秋活动"},"7220":{"id":7220,"name":"红面纱","type":12,"lv":1,"desc":"","origin_desc":""},"7221":{"id":7221,"name":"蒙面纱","type":12,"lv":1,"desc":"","origin_desc":""},"7222":{"id":7222,"name":"脸谱","type":12,"lv":1,"desc":"","origin_desc":""},"7223":{"id":7223,"name":"素雪面纱","type":12,"lv":1,"desc":"这是苏小小赠你的面纱，素白如雪的面料十分轻薄，适合常年在外游历的江湖女侠，佩戴俏丽又能抵御烈阳和风沙。","origin_desc":"成都苏小小给予"},"7224":{"id":7224,"name":"箬笠","type":11,"lv":1,"desc":"这是一顶箬笠，由竹叶棕丝编织而成，一般外出的僧人都会戴在头上遮阳或是蔽雨。","origin_desc":"少林寺时装"},"7225":{"id":7225,"name":"兰花簪","type":11,"lv":1,"desc":"这是一根做工精美的花簪，以上等银子雕刻出兰花模样，小巧可爱，栩栩如生。","origin_desc":"幽州布庄购买"},"7226":{"id":7226,"name":"花面","type":12,"lv":1,"desc":"这是你从莫声孤处获得的花面，脸谱上勾勒着五彩的花纹，造型古怪独特。","origin_desc":"主线剧情获得"},"7227":{"id":7227,"name":"大漠之心","type":11,"lv":1,"desc":"这是小狼崽赠与你的额坠，玉体澄澈，一点白花点缀，十分雅致。","origin_desc":"主线剧情获得"},"7228":{"id":7228,"name":"紫霄冠","type":11,"lv":1,"desc":"这是小狼崽赠与你的玉冠，玉石通透，勾勒着淡淡纹路，远远看去澄澈透亮。","origin_desc":"主线剧情获得"},"7229":{"id":7229,"name":"预言者","type":12,"lv":1,"desc":"这是来自烟雨武道大会的观赛奖励。透过精准的眼光看出判断出获胜队伍并且预测成功，故获得此饰品。传闻戴着类似眼罩的人都有超群的第六感。","origin_desc":"预测武道大会奖励"},"7230":{"id":7230,"name":"面具5","type":11,"lv":1,"desc":"","origin_desc":"鬼市商店购买"},"7231":{"id":7231,"name":"眼罩","type":12,"lv":1,"desc":"戴上眼罩，才是独眼男人的浪漫。","origin_desc":"邹林龙几率掉落"},"7232":{"id":7232,"name":"傀儡面罩","type":11,"lv":1,"desc":"当你打败了墨家巨子，上去揭开了他的面罩，你看到了真相。墨家巨子：一切都结束了，在我的面前只有一片黑暗。我必须被遗忘，如果世界想要从恐惧中重生，今天发生的一切就必须被遗忘！","origin_desc":"墨家巨子几率掉落"},"7233":{"id":7233,"name":"圣诞帽","type":11,"lv":1,"desc":"这是一顶红色的帽子，造型很是奇特，听说似乎是一位叫「剩蛋老人」的高手所戴之物。","origin_desc":"圣诞节活动获取"},"7234":{"id":7234,"name":"鬼面","type":12,"lv":1,"desc":"不知何人制作的鬼脸面具，弯角獠牙甚是骇人。","origin_desc":"九幽商店购买"},"7235":{"id":7235,"name":"星鹿额坠","type":11,"lv":1,"desc":"这是一根做工精美的额坠，中间是一个菱形模样的纯金片，两边是对称的尖牙形装饰，戴在额上别有一番部族之气。","origin_desc":"无暇棍法任务获取"},"7236":{"id":7236,"name":"墨栾笠","type":11,"lv":1,"desc":"这是一顶墨色的斗笠，由棕丝和上好的墨绿的缎料编织缝制而成，宽边大沿，能遮住半块面布，非常适合武士僧侣所用。","origin_desc":"项云给予"},"7238":{"id":7238,"name":"黑纱帽","type":11,"lv":1,"desc":"这是一顶黑纱帽，由上好丝绸编织缝制而成，帽檐纱布下垂，能遮住大半面部。","origin_desc":"桃花专属头饰"},"7239":{"id":7239,"name":"银凤蝶钗","type":11,"lv":1,"desc":"这根珠钗以翠玉雕成，状若蝶翼，冰纹澄澈透亮，珍珠点缀其间，钗头颤袅，发间愈发华彩流转。","origin_desc":"月容专属头饰"},"7240":{"id":7240,"name":"凤冠","type":11,"lv":1,"desc":"这是一顶凤冠，银角似角似羽，两角一分为二，远观似角，近观如羽，以银链相连。","origin_desc":"巫灵儿专属头饰"},"7241":{"id":7241,"name":"黑貂金尾","type":11,"lv":1,"desc":"银色狼牙镶坎额头，金色貂尾垂于胸前，这是黑貂部落王者之冠，只有历代黑貂之王才可佩戴此物。","origin_desc":"拓拔浚专属头饰"},"7242":{"id":7242,"name":"黑竹斗笠","type":11,"lv":1,"desc":"为拘魂阁杀手行走江湖所佩戴的黑竹斗笠，可遮掩头发及双耳，头戴此斗笠能够穿梭于市井之中不被关注。","origin_desc":"拘魂阁时装"},"7243":{"id":7243,"name":"乌纱帽","type":11,"lv":1,"desc":"这是官府官吏常佩戴的帽子，由乌纱制成，此帽无翅，专为朝廷武吏佩戴。","origin_desc":"六扇门时装"},"7244":{"id":7244,"name":"玉兔面具","type":12,"lv":1,"desc":"这是一个栩栩如生的玉兔面具，两耳竖起，花纹别致，戴在脸上瞬间便能将人的气质变得可爱柔和起来。","origin_desc":"周年庆赠送"},"7245":{"id":7245,"name":"桂月头簪","type":11,"lv":1,"desc":"这是一个桂花枝样的头簪，仔细看能发现栩栩如生的桂花图样，甚至仿佛能闻到桂花的香味一般。","origin_desc":"周年庆赠送"},"7246":{"id":7246,"name":"单片眼镜","type":12,"lv":1,"desc":"这是一副单片的眼镜，乃八卦门弟子从泉州的西域商人手中购得，据说带上它便能使眼前一片清明，十分好用。","origin_desc":"八卦门时装"},"7247":{"id":7247,"name":"黄僧帽","type":11,"lv":1,"desc":"这是大昭寺僧人所佩戴的头饰，乌缕缝制，针脚紧密结实，内部还缝制有大块棉花御寒所用，有了它，在茫茫雪域也能保持体温。","origin_desc":"大昭寺时装"},"7248":{"id":7248,"name":"清风冠","type":11,"lv":1,"desc":"这是一个专门为道家女弟子所定制的头冠，头顶是符纸状的长方形图样，两根深蓝色的饰带垂落下来，迎风而动，气质非凡。","origin_desc":"月蓉专属头饰"},"7249":{"id":7249,"name":"雪绒兜帽","type":11,"lv":1,"desc":"取长白山一带不知名野兽的皮毛所制，长长的绒毛观赏性十足，看起来就十分保暖，乃是冬日外出必备之物。","origin_desc":"空绝谷时装"},"7251":{"id":7251,"name":"海魂衫","type":10,"lv":1,"desc":"巨鲸帮众所着之衣，设计看来并不是那么珍贵但用料考究，便于日常行动。","origin_desc":"巨鲸帮时装"},"7252":{"id":7252,"name":"风雨笠","type":11,"lv":1,"desc":"行走江湖多有不便露面之场合，巨鲸帮专属斗笠为您解忧。","origin_desc":"巨鲸帮时装"},"7253":{"id":7253,"name":"竹笠","type":11,"lv":1,"desc":"这是一顶宽檐尖顶的竹笠，其顶尖，形如斗，夹以竹叶，给人以古朴沉稳之感，往往遮住人的眉目，不辨喜悲。","origin_desc":"薛龙城专属头饰"},"7254":{"id":7254,"name":"南山笠","type":11,"lv":1,"desc":"此蓑笠乃是一位隐士鱼翁之物，以竹叶棕丝编织而成，其形质朴，有朗然清秋之意，可谓“性本爱丘山，垂钓清江畔”。","origin_desc":"如梦似幻成就奖励"},"7255":{"id":7255,"name":"紫竹帽","type":11,"lv":1,"desc":"这是一顶以紫竹为材料制成的帽子，帽沿精致，做工细致，是江湖上一巧匠仿制刺客桃花的黑纱帽而作。","origin_desc":"周边商城"},"7256":{"id":7256,"name":"黟然斗笠","type":11,"lv":1,"desc":"这是一件专门为活跃于烟雨江湖的侠士们所订制的周年庆纪念斗笠，是由黑木编织而成，历经江湖风霜而有所破损，是一顶充满着江湖故事的斗笠，穿戴此斗笠的大侠，皆为在江湖上活跃有名的侠士。","origin_desc":"海外周年获取"},"7257":{"id":7257,"name":"鹊桥仙","type":11,"lv":1,"desc":"这是一只极为精致的头饰，上面刻印着象征七夕的金色喜鹊，婉约大方，飘然出尘。","origin_desc":"2022七夕活动获取"},"7258":{"id":7258,"name":"金丝额坠","type":11,"lv":1,"desc":"金纱花带是西域极富盛名的饰品，带身黄金制成，十八缕金丝装点，并缀有一颗精致的红宝石，好似在滚滚黄沙中盛开的一朵红花，极具异域风情。","origin_desc":"2022周年累充活动获取"},"7259":{"id":7259,"name":"红纱轻缠","type":12,"lv":1,"desc":"轻若无物的红纱，掩藏住白玉的神秘。胡琴缓缓拨动，舞姿摇曳，金铃晃动，坐中三千人，无人能目睹纱巾下的颜容。","origin_desc":"2022周年累充活动获取"},"7260":{"id":7260,"name":"海蓝冠","type":11,"lv":1,"desc":"这是一只精致的头冠，暗金的底色配上中央镶嵌的蓝宝石，极为大气，有海纳百川之感。","origin_desc":"2022周年活动赠送"},"7261":{"id":7261,"name":"煤球头套","type":11,"lv":1,"desc":"这是熊熊以蓝鲸岛暗夜守护者煤球为原型所设计的头套，毛绒绒的，一点都不扎。\\n#a10000#【租期남은：#a10000#cloth_7138_zu#a10000#天】","origin_desc":"2022周年偶服"},"7262":{"id":7262,"name":"迷之面具","type":12,"lv":1,"desc":"碧游教传奇杀手迷雾兄弟其中之一人所着之面具，其上花纹诡异，样式另类，光是看着便能感受到丝丝寒意。","origin_desc":"碧游教获取"},"7263":{"id":7263,"name":"雾之面具","type":12,"lv":1,"desc":"碧游教传奇杀手迷雾兄弟其中之一人所着之面具，其上花纹诡异，样式另类，光是看着便能感受到丝丝寒意。","origin_desc":"碧游教获取"},"7268":{"id":7268,"name":"旃檀冠","type":11,"lv":1,"desc":"这是一个沉稳大气的头冠，由某种不知名的玄色矿石打制而成，底部镶着金叶，宛若一只欲展翅高飞的玄鸟。","origin_desc":"2023年元旦活动"},"7269":{"id":7269,"name":"玉叠冠","type":11,"lv":1,"desc":"这是一个做工精致的头冠，底部是白色的厚绒，中间点缀着一颗红玛瑙宝石，戴在头上贵气逼人。","origin_desc":"2023年春节活动"},"7270":{"id":7270,"name":"雪人帽","type":11,"lv":1,"desc":"这是一顶毛绒绒的可爱雪人帽，黄鼻头红帽子，戴在头上十分保暖可爱。","origin_desc":"2022年圣诞活动"},"7271":{"id":7271,"name":"彩翎饰","type":11,"lv":1,"desc":"锦鸡羽毛洗涤之后，抽下单羽捆扎制成头饰，俏皮可爱，辨识度极高。","origin_desc":"家宅服饰制作"},"7272":{"id":7272,"name":"雪绒饰","type":11,"lv":1,"desc":"这是用软绵羊毛制成的头饰，轻飘飘的装饰在头上，雍容大气，也起到了很好保暖作用。","origin_desc":"家宅服饰制作"},"7273":{"id":7273,"name":"天工面罩","type":12,"lv":1,"desc":"据说这是一个根据墨门残存图纸制作而成的面罩，由上好的玉石精心打磨三载后镶上金丝而成，戴在脸上帅气非凡。","origin_desc":"参与创作者活动获取"},"7274":{"id":7274,"name":"桃花簪","type":11,"lv":1,"desc":"这是一枚精致的桃花簪，粉红的桃花灼灼开放，似乎能闻到幽幽的香味一般。","origin_desc":"桃花手办售卖活动获取"},"7275":{"id":7275,"name":"玉兔呈祥帽","type":11,"lv":1,"desc":"这是一个毛绒绒的可爱兔兔帽，戴在头上十分保暖，就算隔很远也能望见两只小耳朵，在人群之中十分显眼。","origin_desc":"2023年春节庙会活动兑换获取"},"7276":{"id":7276,"name":"金丝缠珠冠","type":11,"lv":1,"desc":"这是一顶绞金丝制成的发冠，冠上满插用金银珠翠制成的饰品，十分精致。","origin_desc":"小孟的头饰。"},"7277":{"id":7277,"name":"侠行笠","type":11,"lv":1,"desc":"凌云客为参赛者所准备的斗笠，取名自李白的《侠客行》，寓意江湖豪杰侠行天下，肆意洒脱，千里快哉风。","origin_desc":"凌云试剑活动"},"7278":{"id":7278,"name":"紫心带","type":11,"lv":1,"desc":"这是阿紫亲手缝制的头带，虽然做工粗糙，线头外露。但此物包含真心，堪比千金。其上还缝扣了三颗蓝色晶石点缀，戴在头顶十分引人注目。","origin_desc":""},"7279":{"id":7279,"name":"风铃花环","type":11,"lv":1,"desc":"这是一束用风铃草和诸多海草编织而成的花环，清凉又清香~","origin_desc":"归云岛获取"},"7280":{"id":7280,"name":"绢花簪","type":11,"lv":1,"desc":"巧匠以真丝织物编制而成绢花，缀以碧玺打磨圆润的珠饰。花颜交映，恍惚惊见“云想衣裳花想容”的明媚艳丽。","origin_desc":"2023周年活动获取"},"7281":{"id":7281,"name":"蚕丝帽","type":11,"lv":1,"desc":"一顶儒风气十足的帽子，乃是文人墨客喜好之着装。","origin_desc":"紫阳书院时装"},"7282":{"id":7282,"name":"学士服","type":10,"lv":1,"desc":"紫阳书院专属着装，用珍贵蚕丝所编织，穿在身上清爽舒适，冬可避寒夏能防虫害。","origin_desc":"紫阳书院时装"},"7285":{"id":7285,"name":"牛角帽","type":11,"lv":1,"desc":"这是一个精致可爱的牛角帽，左右两边是用灰棕色皮革制成的耷拉着的耳朵，头顶是两个弯弯的牛角，预示着新的一年牛运亨通，吉祥顺遂！","origin_desc":"2021春节庙会获取"},"7286":{"id":7286,"name":"复仇鬼面","type":12,"lv":1,"desc":"万浩宏为陶渊溢特意制作的鬼面具，与他自身的面具材质相同，穿上后与陶渊溢之气势相佐，可让面对之人有芒刺在背心头大乱之感。","origin_desc":"陶渊溢专属面具"},"7287":{"id":7287,"name":"蝶恋花","type":11,"lv":1,"desc":"这是一根用上好的玉石制成的头钗，靠近底部的装饰被雕刻成了一朵盛开鲜花的模样，衩头上围绕着一只蝴蝶，似乎寓意着春天来临，万物复苏。","origin_desc":"2021年礼包获取"},"7288":{"id":7288,"name":"桑门笠","type":11,"lv":1,"desc":"这是一顶黑褐色的陈旧斗笠，由棕丝和黑竹编制而成，宽边大沿，适宜隐藏身份，也能抵挡一定的袭击，上面斑驳的痕迹正是它历经多次战斗的证明。","origin_desc":"火工老僧专属头饰"},"7289":{"id":7289,"name":"花吟玉钗","type":11,"lv":1,"desc":"这是一个由玉石制成的精致头钗，通体翠绿，隐隐有流光泛出，戴在发间充满温婉可人之气。","origin_desc":"萧佩吟专属头饰"},"7290":{"id":7290,"name":"蟾宫追月","type":11,"lv":1,"desc":"这是一顶绣着圆月与玉兔的精致斗笠，祥云缭绕，栩栩如生，似在奔向月亮而去，是江湖上一位颇有名望的绣娘专为中秋节而制，戴上便显得气质翩翩风度非凡。","origin_desc":"2021中秋活动获取"},"7291":{"id":7291,"name":"澜靖帽","type":11,"lv":1,"desc":"这是一顶状若鲸鱼的绒帽，缝制着两个木质的纽扣，尾巴微微翘起，帽檐是一圈不知何种动物的绒毛，戴在头上十分保暖。","origin_desc":"2021周年活动获取"},"7292":{"id":7292,"name":"金羽钿","type":12,"lv":1,"desc":"这是一个亮闪闪的金钿，整体似一片展开的羽毛，中心镂空，刚好可以露出一只眼睛，戴在脸上十分引人注目。","origin_desc":"2021周年活动获取"},"7293":{"id":7293,"name":"夜皎之面","type":12,"lv":1,"desc":"黑白交错的面具，到底是黑底白条纹还是白底黑条纹，这是个好问题。","origin_desc":"净师傅专属面具"},"7294":{"id":7294,"name":"仿.夜皎之面","type":12,"lv":1,"desc":"这副面具来源不可考，只知真品在淨的身上，任谁也无法将其摘下。","origin_desc":"渠道活动获取"},"7295":{"id":7295,"name":"麋鹿角帽","type":11,"lv":1,"desc":"這是一個雄偉帥氣的麋鹿角帽，頭頂是由黑貂部落勇士捕捉到的雄鹿角磨製而成，戴著這頂帽子，象徵黑貂部落對於自身實力的認同。","origin_desc":"渠道圣诞活动获取"},"7296":{"id":7296,"name":"蝴蝶慢","type":11,"lv":1,"desc":"这是一只通体碧绿的玉簪，簪身精细小巧，浑然天成，饰尾由一束淡黄色的流苏装点，宛如一只在花间舞动的彩蝶，盈盈一点，飘雅出尘。","origin_desc":"净师傅专属头饰"},"7297":{"id":7297,"name":"红玉簪","type":11,"lv":1,"desc":"这是一根由上好的红玉所制成的簪子，造型古朴不失华美，一点朱红更如点睛之笔，似有辞旧迎新之意。","origin_desc":"2022元旦活动获取"},"7298":{"id":7298,"name":"寅虎面具","type":12,"lv":1,"desc":"这是一个栩栩如生的寅虎面具，虽说看起来没有真的猛虎那般凶猛骇人，戴起来却也可能会吓退一般的宵小邪祟。","origin_desc":"2022春节活动获取"},"7299":{"id":7299,"name":"康乃馨","type":11,"lv":1,"desc":"这是一个遵照康乃馨制作而成的发簪，适合在这伟大的节日别上，表达对母亲的感谢。","origin_desc":"2022活动获取"},"7305":{"id":7305,"name":"侠士衫","type":10,"lv":1,"desc":"这是一件侠士衫，由聚宝阁精心制作而成。","origin_desc":"首充套装"},"7310":{"id":7310,"name":"太普长衫","type":10,"lv":1,"desc":"这是一件专门为活跃于taptap的侠士们专属定制的长衫，墨青色打底，再以数层混着雪银丝的亮线绣制图文，十分帅气典雅。","origin_desc":"taptap渠道时装"},"7311":{"id":7311,"name":"青义衫","type":10,"lv":1,"desc":"这是一件专门为活跃于4399的侠士们专属定制的长衫，青白渐变，还有绣娘在下襟处绣上专属的暗语标记，在江湖上是一种身份的象征。","origin_desc":"4399渠道时装"},"7312":{"id":7312,"name":"宝黄长袍","type":10,"lv":1,"desc":"这是一件专门为活跃于好游快爆的侠士们专属定制的长袍，里面是杏黄色的内衬，外面白色的亚麻布，穿在身上非常暖和。","origin_desc":"好游快爆渠道时装"},"7313":{"id":7313,"name":"鸿蒙衫","type":10,"lv":1,"desc":"这是一件专门为活跃于华为的侠士们专属定制的长袍。鸿蒙，意为天地之始，太元之初。","origin_desc":"华为渠道时装"},"7314":{"id":7314,"name":"玖悠衫","type":10,"lv":1,"desc":"这是一件专门为活跃于九游的侠士们专属定制的长衫，轻灵飘逸，明快活泼，穿在身上十分显现帅气。","origin_desc":"九游渠道时装"},"7315":{"id":7315,"name":"鸿蒙笠帽","type":11,"lv":1,"desc":"这是一个专门为活跃于华为的侠士们专属定制的笠帽，戴在头上十分神秘，颇有种高手风范。","origin_desc":"华为渠道时装"},"7316":{"id":7316,"name":"澜靖锦衫","type":10,"lv":1,"desc":"这是一件专门为活跃于官方渠道的侠士们专属定制的锦衫，质地轻巧，袖口与下襟处绣着繁复精致的花纹，配着墨蓝底衬，优雅华贵。","origin_desc":"官方渠道时装"},"7317":{"id":7317,"name":"魅凌锦衣","type":10,"lv":1,"desc":"这是一件专门为活跃于魅族的侠士们专属定制的锦衣，通体暗紫，腰间是一根镶着不知名图腾的腰带，充满煞气，下襟随着微风轻轻飘荡，一股神秘的气息扑面而来。","origin_desc":"魅族渠道时装"},"7318":{"id":7318,"name":"潇弥长衫","type":10,"lv":1,"desc":"这是一件专门为活跃于小米的侠士们专属定制的长衫，袖口与腰带紧箍利落，暗灰的布料乃是由一种江南珍贵的蚕丝织成，肩颈与衣襟处是绣师精心绣制的花纹，更有密文暗藏下襟，彰显身份。","origin_desc":"小米渠道时装"},"7319":{"id":7319,"name":"潇瓯长衫","type":10,"lv":1,"desc":"这是一件专门为活跃于oppo渠道的侠士们专属定制的长衫。青白相间，袖口与下襟处绣着层层叠叠的精致花纹，轻灵飘逸似有仙气。","origin_desc":"OPPO渠道时装"},"7320":{"id":7320,"name":"帷幄长衫","type":10,"lv":1,"desc":"这是一件专门为活跃于vivo渠道的侠士们专属定制的长衫。行走江湖，运筹帷幄，自上衣至下摆层层渐变，配着腰间垂下的两条锦带，充满独特的富贵之气。","origin_desc":"VIVO渠道时装"},"7321":{"id":7321,"name":"明鉴衫","type":10,"lv":1,"desc":"“殷鉴不远，在夏后之世。”这是一件由蓝鲸工作室专门派人远赴江南绣庄，请求最好的绣娘日夜赶工缝制而成的长衫。","origin_desc":"华为渠道时装"},"7322":{"id":7322,"name":"巍义锦衫","type":10,"lv":1,"desc":"这是一件专门为活跃于华为的侠士们专属定制的锦衫。巍巍","origin_desc":"华为渠道时装"},"7323":{"id":7323,"name":"巍义头冠","type":11,"lv":1,"desc":"这是一件专门为活跃于华为的侠士们专属定制的头冠。巍巍","origin_desc":"华为渠道时装"},"7324":{"id":7324,"name":"光棍套裝","type":10,"lv":1,"desc":"(原)二師兄套裝。散發著濃烈單身氣息的套裝，我光棍我驕傲的自信令武林中人不勝唏噓。","origin_desc":"国际渠道时装"},"7325":{"id":7325,"name":"光棍面具","type":12,"lv":1,"desc":"(原)二師兄面具。標誌性的光棍面具，單身狗的驕傲令人感慨，戴著它行走江湖不禁令武林中人激起憐憫之心。","origin_desc":"国际渠道时装"},"7326":{"id":7326,"name":"禾屯长衫","type":10,"lv":1,"desc":"这是一件专门为活跃于河豚渠道的侠士们专属定制的长衫，蓝白相间，轻灵飘逸，穿在身上显得颇有侠气。","origin_desc":"河豚渠道时装"},"7327":{"id":7327,"name":"米古锦衫","type":10,"lv":1,"desc":"这是一件专门为活跃于咪咕渠道的侠士们专属定制的长衫，黑红相间，干脆利落，一看便是行走江湖之人。","origin_desc":"咪咕渠道时装"},"7328":{"id":7328,"name":"樱花盛开","type":10,"lv":1,"desc":"材质为柔软丝绸，粉色的设计简约大方，袖子呈曲线状，裙摆宽大，行走时飘逸自然，优雅灵动，体现出上薄下厚的端庄闲雅。整套韩服线条兼具曲线与直线之美，相传此衣源于忠清北道一位大师之手。","origin_desc":"韩服预约时装"},"7329":{"id":7329,"name":"饰品冠","type":11,"lv":1,"desc":"这是一个专门为韩服预约侠士们专属定制的头饰，戴在头上贵气不凡，颇有种高手风范。","origin_desc":"韩服预约时装"},"7330":{"id":7330,"name":"紫色芳香","type":10,"lv":1,"desc":"华贵典雅的纹样凸显出衣服主人的身份不凡，采用传统染色工艺，以植物的花、叶、籽等为原料。衣服布料具有大自然的色彩，丰润而纯正。","origin_desc":"韩服上线时装"},"7331":{"id":7331,"name":"珠花簪","type":11,"lv":1,"desc":"这是巧匠仿照传统的样式，以金银珠玉打造的华美头饰，戴在头上显得格外典雅端庄。","origin_desc":"韩服上线时装"},"7337":{"id":7337,"name":"无相遮","type":12,"lv":1,"desc":"这是聂风用以遮掩左眼的眼罩，看似普通，却因为跟随聂风许久，沾染了些许特殊的气息。","origin_desc":""},"7338":{"id":7338,"name":"月明心清","type":11,"lv":1,"desc":"千缕红丝伴月华，一片赤心尽坦荡。银冠皎若中天明月，绯色丝绳缠系发间，银辉落于红绦之上，表里清明，藏尽心胸坦荡之怀。","origin_desc":"特惠头饰"},"7339":{"id":7339,"name":"笑楼兰","type":12,"lv":1,"desc":"这是从古楼兰国时期便流传下来的面罩，以黄金为底，宝石作为点缀，万种风情皆从一双眸中来。","origin_desc":"宿敌再临"},"7340":{"id":7340,"name":"鹊羽衔月冠","type":11,"lv":1,"desc":"「鹊辞穿线月，人间望玉钩。」巧匠以喜鹊穿月为题，用银丝绞出弯月与鹊羽，错落间缀满红宝石，仿照星辰的光芒打磨成闪耀的火彩，化作漫天流霞点缀鬓发之间。","origin_desc":"25七夕"},"7341":{"id":7341,"name":"浣影纱","type":12,"lv":1,"desc":"这是一袭大漠旅人常佩的面纱，布色仿若漫天黄沙，轻薄若烟。纱上细纹隐映，既能遮蔽风尘，又添几分神秘。随步伐而动时，透着一缕行者的洒脱。","origin_desc":"2025周年庆活动获取"},"7342":{"id":7342,"name":"沧海浪宇","type":11,"lv":1,"desc":"此头饰以南海壮观的浪涛为灵感，细银流苏如浮沫般悬挂于碧蓝的海浪贴花一侧。摇晃时便会发出如远方潮水涌来时的空灵回响，似将整个南海碧波凝于发髻之间。","origin_desc":"2025周年庆活动"},"7343":{"id":7343,"name":"棉驹小冬帽","type":11,"lv":1,"desc":"这是一顶棉花团成的绒绒冬帽，巧手织成小马的模样，不但有保暖只用，更是寓意了一马当先、马到功成的好兆头。","origin_desc":"2025年新春庙会获取"},"7344":{"id":7344,"name":"相见无期","type":11,"lv":1,"desc":"夜尽灯枯，幽冥引路。年轻人，相见是缘，老朽送你一程。","origin_desc":"碧游总坛"},"7345":{"id":7345,"name":"赤侠斗笠","type":11,"lv":1,"desc":"这是一顶承载着某位侠士侠义之气的斗笠，铁片密缝如甲，笠緣火纹吞吐，十载饮冰霜，一腔血难凉。","origin_desc":"2026时装活动赠送"},"7346":{"id":7346,"name":"烈隐面具","type":12,"lv":1,"desc":"玄铁覆面，焚焰纹深。炽魂守于无声处，功名散入万家灯。配戴此装扮，只感觉身寄红尘千盏外，诗成白刃一行中。","origin_desc":"2026时装活动赠送"},"7347":{"id":7347,"name":"碧桃芳菲","type":11,"lv":1,"desc":"这是一枚参照山桃红花打造而成的发饰，碧玉为枝，琼玉作花，点点珍珠拟花瓣飘坠，灵巧若神，如同将盛开于春日的桃花别在鬓边，灼灼倾城色，又见一年春。","origin_desc":"26清明"},"7349":{"id":7349,"name":"赤玉冠","type":11,"lv":1,"desc":"这是一顶精致的银冠，冠面以精工雕刻宝相花纹，南红珠点缀其中，绛色透亮而彰显威仪。","origin_desc":"2026五一礼包专属"},"7350":{"id":7350,"name":"朱叠冠","type":11,"lv":1,"desc":"这是一个朱色的头冠，中间镶着金制的精致雕饰，戴在头上贵气非凡。","origin_desc":"2024春节头饰"},"7351":{"id":7351,"name":"红绒点雪帽","type":11,"lv":1,"desc":"这是一顶毛绒绒的可爱冬帽，云朵般软绵绵的手感让人爱不释手，戴起来还有两只圆圆的小熊耳朵。","origin_desc":"海外2023圣诞头饰"},"7352":{"id":7352,"name":"龙骨缠冠","type":11,"lv":1,"desc":"这是一顶以白玉象牙制作而成的头冠，仿照龙骨精心雕琢，观之威风飒然，触之细腻润泽，彰显戴冠者的威严和尊贵。","origin_desc":"2024元旦头饰"},"7353":{"id":7353,"name":"哇夏","type":11,"lv":1,"desc":"这是一顶以狐狸毛制成的毛毡帽，是雪原上人人喜爱的御寒保暖之物，不论男女老少都会珍藏着一顶精心制作的哇夏。","origin_desc":"雪原-支线奖励"},"7354":{"id":7354,"name":"巴珠","type":11,"lv":1,"desc":"这是一个用各类珠宝玉石连缀而成的宝饰，乃是玛尔部落民众世代相传的珍宝，佩戴之后仿佛能听到到他们在耳边虔诚的祈福。","origin_desc":"雪原-小势力商店购买"},"7355":{"id":7355,"name":"游龙献瑞帽","type":11,"lv":1,"desc":"这是一顶毛绒绒的可爱冬帽，龙角和龙须皆由棉线编织，轻软可爱，迎风时飘飘状神龙游动之态，为佩戴之人送上最美好的祝愿。","origin_desc":"2024春节头饰"},"7356":{"id":7356,"name":"青岭莺啼","type":11,"lv":1,"desc":"这是仿照莺鸟形态编织而成的发簪，似见一只小小鸟儿在鬓发之间清脆鸣唱。那是万物萌动的喧闹，歌颂着春日的美好祝愿。","origin_desc":"24清明节任务"},"7357":{"id":7357,"name":"冥蛇骨冠","type":11,"lv":1,"desc":"这是以九幽深处发现的奇异蛇骨连缀而成的饰环，触之生寒，似有死气于其中流转。","origin_desc":"九幽90商店"},"7358":{"id":7358,"name":"紫红冠","type":11,"lv":1,"desc":"万紫千红，灿若朝霞，传说佩戴此冠，姻缘便会很快来到。","origin_desc":"归云岛获取"},"7359":{"id":7359,"name":"花海拾遗环","type":11,"lv":1,"desc":"这是由花海中所寻花瓣制成的头饰，银线穿花，聚而成环。看上去宛如一枚花海遗珠，清亮可爱，靓丽非凡。","origin_desc":"2024礼包专属"},"7360":{"id":7360,"name":"暮色花语","type":11,"lv":1,"desc":"往昔暮色映晚霞，只取其中半抹光华，晕为色彩绣入头饰，刹那间尽显繁花。","origin_desc":"2024礼包专属"},"7361":{"id":7361,"name":"端阳榴花簪","type":11,"lv":1,"desc":"昔古人“首簪榴花、艾虎于髻”，佩榴花造型的发簪于顶冠，留香弥漫，光艳照人，更显端阳佳节的热烈浓艳。","origin_desc":"2024礼包专属"},"7362":{"id":7362,"name":"甜党头巾","type":11,"lv":1,"desc":"这是一根红色的发带，中间绣有一个“甜”字，佩戴者不仅仅是甜粽子的爱好者，更是要为甜粽子而战的英雄。\\n#a10000#【限时天数：#a10000#cloth_7362_zu#a10000#天】","origin_desc":"端午节专属"},"7363":{"id":7363,"name":"咸党头巾","type":11,"lv":1,"desc":"这是一根蓝色的发带，中间绣有一个“咸”字，佩戴者不仅仅是咸粽子的爱好者，更是要为咸粽子而战的英雄。\\n#a10000#【限时天数：#a10000#cloth_7362_zu#a10000#天】","origin_desc":"端午节专属"},"7364":{"id":7364,"name":"慈悲白面","type":12,"lv":1,"desc":"此面具本为闻香教教徒为遮盖凶狠面相所用，特意叮嘱巧匠画成慈悲面世之像，一副普渡众生之态。","origin_desc":"闻香教-林雪鹊"},"7365":{"id":7365,"name":"奇人笠","type":11,"lv":1,"desc":"奇人非乞人，奇人要不羁之象，非不自爱。奇人要有自在之感，非懒散不事。此乃奇人笠，头带此笠，不可隔绝悲悯之观。","origin_desc":"奇人庄小势力"},"7366":{"id":7366,"name":"红缨头带","type":11,"lv":1,"desc":"这是一根别致喜庆的缨绳， 以柔软耐用的红色丝线编织而成，点缀两团雪白的绒球，彷佛红梅白雪点缀于发髻，更显灵动活泼。","origin_desc":"2025春节签到活动"},"7367":{"id":7367,"name":"战国冠","type":11,"lv":1,"desc":"此为战国冠，造型古朴华彩，是今人模仿古人衣着所仿制头冠。","origin_desc":"2024周年庆签到活动"},"7368":{"id":7368,"name":"兰夜谣","type":11,"lv":1,"desc":"这是一件专为七夕佳节所制的发饰。汇兰之夜，陌陌长情。巧匠用其高超的技艺将金丝层层缠绕于头冠之上，并以红绳穿玉，倩影流光。同时也有“姻缘既至，切莫辜负”之意。","origin_desc":"2024七夕礼包专属"},"7369":{"id":7369,"name":"金莲花簪","type":11,"lv":1,"desc":"用千枚金片所打造的头簪，光是在造型上就足足耗费了三十日光景。金莲盛开，摇曳生辉，此物只应天上有。","origin_desc":"闻香教-王麟"},"7370":{"id":7370,"name":"蜡染头带","type":11,"lv":1,"desc":"这是绣娘秋娘所蜡染的头带，白布为底，蜡染湛蓝朵朵，此物是她心中最后的净土。","origin_desc":"支线任务"},"7371":{"id":7371,"name":"朔北金腰","type":12,"lv":1,"desc":"此物曾是商家堡珍宝，却被兽王庄夺取多年。金铁做饰，雕刻山君咆哮之像，熊皮为底，狸毛拥簇，好一个威严霸气的金腰带。","origin_desc":"支线任务"},"7372":{"id":7372,"name":"织彩花环","type":11,"lv":1,"desc":"采撷蓝鲸谷花圃中新近盛开的繁盛花朵连缀而成的花环，散发着四溢的花香，戴之令人身心愉悦。","origin_desc":""},"7373":{"id":7373,"name":"玉兔头套","type":11,"lv":1,"desc":"这是熊熊以中秋佳节的小玉兔为原型所设计的头套，毛绒绒的，一点都不扎。\\n#a10000#【租期남은：#a10000#cloth_7193_zu#a10000#天】","origin_desc":"2024周年偶服"},"7374":{"id":7374,"name":"碧海晨晖","type":11,"lv":1,"desc":"莹星入凉夜，碧海映晨辉。该头饰由柔软的丝绒为底，表面放置青金石，并缠以挂珠。沐浴在晨光之中，便能四色相汇，互为映衬。","origin_desc":"2024周年签到"},"7375":{"id":7375,"name":"大喜白面","type":12,"lv":1,"desc":"此面具本为闻香教教徒为遮盖凶狠面相所用，特意叮嘱巧匠画成欢喜摸样，但却在指点之下画成奸诈狂笑之相。","origin_desc":"闻香教王麟成就"},"7376":{"id":7376,"name":"点珠金丝冠","type":11,"lv":1,"desc":"这是一顶以金丝编织而成的头冠，其中镶有血玉，矜贵威武。内层缝一圈狐狸毛，以作行军的御寒之用。","origin_desc":""},"7377":{"id":7377,"name":"银簪朱花钿","type":11,"lv":1,"desc":"这是姑苏银匠以独特技法打造的盘蛇银簪，每一枚银簪都是以十根柔软轻巧的丝银盘绞而成，取其十全十美的寓意。配以红绳为饰，摇曳生姿。","origin_desc":"2025年新春庙会获取"},"7378":{"id":7378,"name":"酬神绡","type":11,"lv":1,"desc":"这是用红绸、银铃、兽骨编制而成的精美头饰。点缀于发上，如烂漫红花遍于山间。","origin_desc":""},"7380":{"id":7380,"name":"祭礼凶面","type":12,"lv":1,"desc":"碧游教祭礼时迷雾刺客所着之面具，迷雾二人行刺之时从不佩戴此物，也只有如不老半仙出关这等不寻常时节，他二人才会将此物带在身上。","origin_desc":"战斗成就获得"},"7381":{"id":7381,"name":"出尘","type":11,"lv":1,"desc":"青白色发冠，发簪两端有仙鹤羽饰，相传此物是某一个修道之人遗留之物，乃是玄真道人的珍藏。","origin_desc":"战斗成就获得"},"7382":{"id":7382,"name":"合蕊缠丝簪","type":11,"lv":1,"desc":"这是周武英赠送给你的发簪，簪花取自玄冰火髓石，寒炽二色于光影流转间熠熠生辉。缀珠以雪银双丝巧妙交叠，恍若将银汉星辉映照于青丝之间，更寄托了送簪人的美好祝愿。","origin_desc":"支线任务"},"7383":{"id":7383,"name":"云涯冠","type":11,"lv":1,"desc":"这是一顶秀气的头饰，冠底轻巧如流云，缀以精致银丝状枝纹，与清润的衣色交相辉映。日光下粼粼微闪，行走时如携一缕清岚。","origin_desc":"25五一"},"7384":{"id":7384,"name":"羌姆","type":12,"lv":1,"desc":"此乃横澜谷巫师所佩之面具，鬼面恶煞，凶神毕露，是横澜谷巫师身份的象征。","origin_desc":"横澜谷掉落"},"7385":{"id":7385,"name":"风花雪月","type":11,"lv":1,"desc":"这是大理最具标志性的头饰，白穗取自下关风，绣花代表上关花，银饰寓意苍山雪，弯月形状对应洱海月，可谓诗意与美感并存。","origin_desc":"大理裁缝铺获得"},"7386":{"id":7386,"name":"扎染头巾","type":11,"lv":1,"desc":"这是黄笑笑为感谢你而赠与的礼物，采用大理特色扎染工艺，颜色清新雅致，尽显南诏风情。","origin_desc":"大理支线-黄笑笑"},"7387":{"id":7387,"name":"清霄梦回","type":11,"lv":1,"desc":"这是一顶寄语清霄的头饰。银钗交错，点缀青染，蝶冠层叠起伏，流苏垂落如帷。据说此式古饰正是那一代宗师寄托对故友深情的心意所在。","origin_desc":"25端午"},"7388":{"id":7388,"name":"烬海行","type":11,"lv":1,"desc":"行侠义天下，炽热不可挡。这顶斗笠来头颇深，曾是杭州府知名裁缝师赠予救命恩人的谢礼，又经侠士之手捐赠穷苦百姓，几经辗转流入凌云客手中。","origin_desc":"凌云试剑活动"},"7389":{"id":7389,"name":"紫绡缀珠环","type":11,"lv":1,"desc":"这是一个以深海明珠串缀而成的发环，系有宝石坠珠，眉心处添一段紫绡缠头，尽显风流雅致。","origin_desc":"特惠头饰"},"7390":{"id":7390,"name":"强梁","type":12,"lv":1,"desc":"这是一张狰狞可怖的兽面。名取自傩兽“强梁”，此兽传闻中专吞鬼疫。象征勇猛与刚劲。","origin_desc":""},"7391":{"id":7391,"name":"傩母","type":12,"lv":1,"desc":"这是一张面目娇柔和善的女人面。名取自傩神化身“傩母”。其传闻中恩泽大地，护佑万物。是为大地之母。","origin_desc":""},"7392":{"id":7392,"name":"伯奇","type":12,"lv":1,"desc":"这是一张缀满鸟羽，略带狰狞的的类禽类兽面。名取自傩兽“伯奇”，此兽传闻中可吞噬噩梦恶欲，滋养人心。","origin_desc":""},"7393":{"id":7393,"name":"方相","type":12,"lv":1,"desc":"这是一张银白的半遮面。名于取自傩神化身“方相”。传闻中方相可幻化出百形千貌，无相也有相。","origin_desc":""},"7394":{"id":7394,"name":"赤执冠","type":11,"lv":1,"desc":"六扇门赠予钟无月之物，以深红织带束发成高马尾，收敛行走时的冗余与破绽；额前发冠暗嵌盈亏之形，线条锋利而不张扬。佩戴此冠者，视为奉令行事，利落朗正。","origin_desc":"钟无月奇遇奖励"},"7395":{"id":7395,"name":"玄流笠","type":11,"lv":1,"desc":"这是一顶由拘魂阁授予姜逸尘的制式斗笠，以黑竹为形，墨纹为骨，笠檐低垂。暗刻流魂纹路，不显于外，仅在靠近时隐隐生辉，令来者顿感杀气夺心。","origin_desc":"姜逸尘奇遇奖励"},"7396":{"id":7396,"name":"鹊揽星华","type":11,"lv":1,"desc":"银箍缀碎星流辉，鹊玉斜簪挽流云。长河星影垂落鬓边，鹊衔珠缕缠系发梢，星河漫绕发间，藏尽七夕相思，满目清辉温柔。","origin_desc":"26七夕"},"7401":{"id":7401,"name":"夺命镖囊","type":12,"lv":1,"desc":"放于腰间的暗紫色暗器囊，其内藏有几枚江紫衣密制的夺命镖，这些夺命镖不经特殊技法难以发挥威力，如今在你手中也只有装饰之用。","origin_desc":"战斗成就获得"},"7402":{"id":7402,"name":"药师腰包","type":12,"lv":1,"desc":"枯骨门药师孟昆随身所配之物，用不知名木料与皮革所制，孟昆将不少研制出的药瓶与毒方藏于其中。","origin_desc":"战斗成就获得"},"7403":{"id":7403,"name":"铁腰刀","type":12,"lv":1,"desc":"铁刃门信物，本体为精铁所制的一把钝刃小刀，挂于腰间，向世人展示铁刃门之身份。","origin_desc":"战斗成就获得"},"7404":{"id":7404,"name":"仙人腰带","type":12,"lv":1,"desc":"不老半仙寿与天齐，他便是碧游教独步西域的见证，相传每一任碧游教主上位，都会将一枚玉石赠与不老半仙，如今这腰带共嵌有八枚珍奇玉石...","origin_desc":"战斗成就获得"},"7405":{"id":7405,"name":"铁卦盘","type":12,"lv":1,"desc":"柳荆所带之物，本身不过是个可转动的铁质挂盘，因你对其所作所为实难以忘怀，故而将这大恶人诛杀之后将此物制成挂饰，戴于腰间。","origin_desc":"战斗成就获得"},"7406":{"id":7406,"name":"尘世若戏","type":12,"lv":1,"desc":"顾离手持折扇，扇面写有【尘世若戏】四字。","origin_desc":"战斗成就获得"},"7407":{"id":7407,"name":"祝馀","type":12,"lv":1,"desc":"一个内藏祝馀草的典雅佩囊，佩囊外表绣面精美，为黎山仙子所佩之物。","origin_desc":"战斗成就获得"},"7408":{"id":7408,"name":"余念","type":12,"lv":1,"desc":"昔日李雷云出走山门时所带的唯一物品，此物形若匕首，但并不锋利，其上随处可见花枝状饰物，似乎是一礼器，或是谁人的赠品。","origin_desc":"战斗成就获得"},"7409":{"id":7409,"name":"蓝鲸腰坠","type":12,"lv":1,"desc":"这是一个精致的腰坠，腰间雕刻着一只蓝白相间的鲸鱼形状，侧边一串精致的小鱼金饰，在光线照射下闪着亮光。","origin_desc":"2024周年庆获得"},"7410":{"id":7410,"name":"蓝鲸腰坠","type":12,"lv":1,"desc":"这是一个精致的腰坠，腰间雕刻着一只蓝金相间的鲸鱼，侧边一串精致的小鱼金饰，在光线照射下闪着亮光。","origin_desc":"2024周年庆获得"},"7412":{"id":7412,"name":"沉香古扇","type":12,"lv":1,"desc":"以南海沉香精雕而成的扇骨，覆上绣着金丝镂的绸缎扇面，一股浓郁的香气自扇体中飘散而出。","origin_desc":"特殊奇遇获得"},"7413":{"id":7413,"name":"金檀宝盒","type":12,"lv":1,"desc":"材质似木非木，似石非石，持握手中却轻巧异常。盒面上书两古体大字，不知其来历何处。","origin_desc":"特殊奇遇获得"},"7414":{"id":7414,"name":"赤血如意","type":12,"lv":1,"desc":"通体赤红的小巧玉如意，表面泛起淡淡的红光，神妙异常。","origin_desc":"特殊奇遇获得"},"7415":{"id":7415,"name":"弈剑腰饰","type":12,"lv":1,"desc":"象征弈剑阁阁主身份的腰饰。腰间墨黑饰以白刃利剑，流彩照人。素雅简约中不失气派。","origin_desc":"特殊奇遇获得"},"7416":{"id":7416,"name":"四相合一","type":12,"lv":1,"desc":"风林火山四兄弟自习武开始，每人各佩戴一块玉佩，分别为青蓝色风玉佩、绿色林玉佩、赤红火玉佩、岩灰山玉佩；四块玉佩可拼凑合一。","origin_desc":"战斗成就获得"},"7417":{"id":7417,"name":"文武佩","type":12,"lv":1,"desc":"徐夫子赠与李一尘之物，墨玉雕成扇状，边缘锋锐如刃，剑刻玉片，薄如蝉翼，象征文武双合道。经匠师鉴定，此玉佩以昆仑冰髓玉雕成，透如寒冰，李一尘对其爱不释手。","origin_desc":"李一尘任务奖励"},"7418":{"id":7418,"name":"未知腰饰","type":12,"lv":1,"desc":"徐夫子赠与李一尘之物，墨玉雕成扇状，边缘锋锐如刃，剑刻玉片，薄如蝉翼，象征文武双合道。经匠师鉴定，此玉佩以昆仑冰髓玉雕成，透如寒冰，李一尘对其爱不释手。","origin_desc":"李一尘任务奖励"},"7419":{"id":7419,"name":"腰缠万贯","type":12,"lv":1,"desc":"昔年有一古怪道士，独来独往斩杀害人野兽。古稀之年收下一徒。将百姓恩赐的善钱制成此物，赠予小徒，希望他腰缠百善，行侠仗义。","origin_desc":"凌云试剑活动"},"7420":{"id":7420,"name":"鹤云玉带","type":12,"lv":1,"desc":"似鹤如玉，白羽玉相映，如鹤游碧空，悠然得意。此乃名工巧匠得意之作，寻常都是达官贵人所佩戴的腰饰，十分罕见。","origin_desc":"凌云试剑活动"},"7421":{"id":7421,"name":"御赐金铲带","type":12,"lv":1,"desc":"这是你陪同火工老僧参加厨神争霸赛赢得的御赐锅铲，通体鎏金，熠熠生辉。见者言道：铁棍常和尚，一棍定乾坤，一铲安天下。","origin_desc":"火工老僧任务奖励"},"7422":{"id":7422,"name":"墨云垂雪","type":11,"lv":1,"desc":"这是镖师为答谢救命之恩所赠的斗笠，中心镂空，镶以金线，缀以白绡，别有一番潇洒清逸。","origin_desc":"李一尘任务奖励"},"7423":{"id":7423,"name":"钟乳石腰坠","type":12,"lv":1,"desc":"这是在林三所留之物中寻到的玉腰饰。玉佩以黑系带相连，系一钟乳石样玉佩，似乎是林三在洞中所打造。","origin_desc":"衡山奇遇获得"},"7424":{"id":7424,"name":"翎玉流光","type":12,"lv":1,"desc":"太乙赠与南知意之物，以温润青玉为骨，玉心浅刻八卦纹路，外缘柔化成圆，点缀翎丝、珍珠与细流苏，行走间犹如微光轻摇，静而不滞。","origin_desc":"南知意奇遇奖励"},"7425":{"id":7425,"name":"鸣云磬玉佩","type":12,"lv":1,"desc":"工匠以上等玉石雕琢而成，表面光滑透亮，泛着温润的白色光泽，宛如层层云雾环绕，立见松柏貌，行则鸣佩玉。","origin_desc":"2026春节签到活动"},"7427":{"id":7427,"name":"影煞","type":12,"lv":1,"desc":"这是一只极为锋利的匕首，上面有淡淡黑光浮现。曾经是日下影的兵器，如今为你所得。","origin_desc":"战斗成就获得"},"7428":{"id":7428,"name":"春华秋实","type":12,"lv":1,"desc":"采得冰心凝作骨，犹带寒山雪上痕。这是一个小巧玲珑的药篓。以雪山寒竹为骨，篓身霜白浸染，篾片间隐隐流转银白纹路。篓口斜插一株冰心草，草叶莹润如玉。","origin_desc":"于小雪奇遇"},"7429":{"id":7429,"name":"平安符","type":12,"lv":1,"desc":"这是一个泛黄的平安符，系了一根红色，寄托了故友对陈元封的美好的祝福，愿其平安遂顺，无病无忧。","origin_desc":"陈元封奇遇奖励"},"7430":{"id":7430,"name":"铜奇门方镜","type":12,"lv":1,"desc":"这是谢阴阳随身携带的铜奇门方镜，古老的花纹透露出神秘的气息，显然是大有来头。","origin_desc":"宿敌再临"},"7500":{"id":7500,"name":"蛮山傩使","type":10,"lv":1,"desc":"傩使千面，素心一点。这是初遇时央蛮所穿的衣物。红褂以刺绣缘边，青绿点缀其间。乌黑内衬下摆有银片飘摇作响。尽显蛮山少女的灵动神秘。","origin_desc":"央蛮专属"},"7501":{"id":7501,"name":"灵巫天问","type":10,"lv":1,"desc":"这是一件华美的锦缎长袍，颇有楚巫风情。里外共三层，青绿色内衬如远黛青山，黑色长袍暗纹精美，又饰以红色披挂与腰带。更有金铜饰品脆响叮咚。","origin_desc":""},"7502":{"id":7502,"name":"灵蛇绕梅袍","type":10,"lv":1,"desc":"这是一件朱砂色的喜庆锦袍，内有深浅色单衣叠穿，外着红色长袍，衣摆绣有灵蛇绕梅花，彰显匠心巧手。袖口缝有一圈白绒，绒毛的柔软触感让人在冬日也能感到温暖与舒适。","origin_desc":"春节活动"},"7503":{"id":7503,"name":"澜晖绮裳","type":10,"lv":1,"desc":"此裳裁自圆领旧制，衫裤并举，轻薄贴体便行走，劳作闲游皆宜。衣袂轻扬，裳色清润，因此绮而不艳；春时节令着此裳，正是“翠陌游人衣色新，草长花飞日光暖”的人间好景。","origin_desc":"五一活动"},"7504":{"id":7504,"name":"幽丝袍","type":10,"lv":1,"desc":"腐骨娘娘心喜衣物，此衣由蚕丝所至，轻薄似薄冰，薄丝染幽色以遮挡万千风情，朦胧之中神秘感自生。","origin_desc":"副本：武神殿腐骨娘娘"},"7505":{"id":7505,"name":"云岫苍衫","type":10,"lv":1,"desc":"这是一套月白色的锦缎箭袖袍，由苍山派红姑所制，窄袖利落，衣摆以银线绣苍山山峰的暗纹，腰间悬流苏玉佩，衣袂翻飞间自显苍山气韵。","origin_desc":"大理苍山派"},"7506":{"id":7506,"name":"求灵","type":10,"lv":1,"desc":"这是一套横澜谷巫师所制的长袍，暗红色调尽显邪气，有血线穿梭其中，穿久了整个人似乎多了几分煞气。","origin_desc":"大理横澜谷"},"7507":{"id":7507,"name":"蓝溪梦","type":10,"lv":1,"desc":"这是一套白族传统服饰，以白族传统扎染技法染制而成，靛蓝如水，如梦似幻，装饰色调明快大方，女款活泼俏丽，男款英俊潇洒。","origin_desc":"大理裁缝铺获得"},"7508":{"id":7508,"name":"瑶雪舞雩","type":10,"lv":1,"desc":"此乃成都隐士高人应故人所托而制的节日华服，风乎舞雩，瑶雪梦回。外衫以天青色浸染，袖襟处作银丝捻以山海纹饰，广袖垂云蜀锦覆之。身着此衣，只觉华而不奢，端丽与风雅俱存。","origin_desc":"端午活动"},"7509":{"id":7509,"name":"绯绡云衣","type":10,"lv":1,"desc":"此衣裳粉若初绯，薄如轻绡，腰间一缕天青，垂下红丝点点。其面料清透，夏日穿之，凉意沁骨，行走间自有风生水起；衣摆微动，宛若云中轻仙步下凡尘。","origin_desc":"商城常驻"},"7510":{"id":7510,"name":"朱雀长袍","type":10,"lv":1,"desc":"此衣袍融合中原、西域两地衣着特点，既又华章之美又兼异域风情，纹饰细节无不表露来自名家之手，黑红交配色下贵气威严，可是一件不可多得的宝衣。","origin_desc":"血魔老祖挑战"},"7511":{"id":7511,"name":"惊云战衣","type":10,"lv":1,"desc":"步惊云常着的劲装。赤红披风随性洒脱，上身量体裁衣，下着麻布裤，脚踏长靴。干练朴素，却尽显强者之姿。","origin_desc":"步惊云专属"},"7512":{"id":7512,"name":"火麟战甲","type":10,"lv":1,"desc":"这是一套轻便的战衣。上身鳞甲细密，下装短摆长靴，更有红色披风点缀。威风八面，令人望风而靡。","origin_desc":""},"7513":{"id":7513,"name":"夜阑","type":10,"lv":1,"desc":"风止更漏残，夜阑罗刹至。这身黑色劲装以金缕紫绸点缀，下摆饰以暗纹花样，隐约透出杀伐之气。","origin_desc":"累充活动获得"},"7514":{"id":7514,"name":"云崖客","type":10,"lv":1,"desc":"云雾穿崖过，青石不动摇。这件宝衣来头颇深，曾是杭州府知名裁缝师赠予救命恩人的谢礼，又经侠士之手捐赠穷苦百姓，几经辗转流入凌云客手中。","origin_desc":"凌云试剑活动"},"7515":{"id":7515,"name":"鹊羽衔月裳","type":10,"lv":1,"desc":"「鹊辞穿线月，人间望玉钩。」绣娘选红缎为衣，玄缎为裳，缎面以银丝织出喜鹊穿月的吉祥绣图，腰间束有串珠腰带，袖口、衣摆镶有玉石闪烁夺目，如同漫天流霞点缀衣裳之间。","origin_desc":"七夕限时活动获取"},"7517":{"id":7517,"name":"扶云覆海","type":10,"lv":1,"desc":"该华服出自隐居于广阔南海的高人之手，裙身层叠如浪，银线勾勒浪花破碎之景。下摆处织入暗纹海浪，行走间如潮汐翻涌。身着此衣而行，便似踏浪飞驰，将南海的无尽梦境穿着于身。","origin_desc":"2025周年庆活动获取"},"7518":{"id":7518,"name":"逐沙行歌","type":10,"lv":1,"desc":"这是一身适合行走于黄沙万里的侠客衣装，一边剪裁利落，便于驰行；另一边则长风卷轻袖，似随沙海起伏而生。衣色沉稳，其间点缀赤纹，仿佛旅途中的一抹斜晖。","origin_desc":"2025周年庆获取"},"7519":{"id":7519,"name":"断念","type":10,"lv":1,"desc":"贪瞋痴念，爱恨愁苦。情丝不断，剑道难成。迷惘的剑客，你的剑道在何方？","origin_desc":""},"7520":{"id":7520,"name":"疏影墨岚","type":10,"lv":1,"desc":"此衣素白如雪，边饰以玄墨，金线隐隐流光。下摆花纹若墨入清泉，层层晕开，宛如远山叠影。行走间衣角微荡，似风起岚生，气韵清远，静中如有山水之势。","origin_desc":""},"7521":{"id":7521,"name":"皎鸾绛紫袍","type":10,"lv":1,"desc":"「皎皎鸾凤姿，飘飘神仙气。」绣娘巧用天蚕丝织成绛紫袍，配以紫金双线绣出形态各异的鸾鸟，栩栩如生。襟口系有星砂银链，灼光点点，宛如晨星初透云海，举手投足间紫霞缭绕，恍见蓬莱仙踪。","origin_desc":"2026元旦累充活动获取"},"7522":{"id":7522,"name":"寒衣绛狩","type":10,"lv":1,"desc":"此衣以冬梭厚织沉红外袍，革纹与披布层叠，稳若霜风。袖领与袍角有暗纹内敛，行至灯下方显锋息；腰扣银光点点，正如新岁初晨的霜华轻落。一身干练，如此踏雪入江湖。","origin_desc":"2026春节活动赠送"},"7523":{"id":7523,"name":"星辰幻夜","type":10,"lv":1,"desc":"这是一套巧夺天工的衣袍，以不同层次叠染出来的轻容纱，配以金线绣出星宿纹饰，层层堆叠出星空般变幻无穷的衣摆，举手投足间如同群星闪烁，璀璨夺目。","origin_desc":"商城常驻"},"7525":{"id":7525,"name":"一步黄泉","type":10,"lv":1,"desc":"此衣以冬梭厚织沉红外袍，革纹与披布层叠，稳若霜风。袖领与袍角有暗纹内敛，行至灯下方显锋息；腰扣银光点点，正如新岁初晨的霜华轻落。一身干练，如此踏雪入江湖。","origin_desc":"2026春节活动赠送"},"7526":{"id":7526,"name":"侠风烈骨","type":10,"lv":1,"desc":"该衣为某位侠士精心制作而成，赤衣如焰、白袍似雪，寒梅绽放，将江湖儿女的刚烈与侠义织入纹路。着此衣而行，纵前路霜雪满途，亦能以侠风拂世道，凭烈骨铸山河。","origin_desc":"2026时装活动赠送"},"7527":{"id":7527,"name":"碧游长老衣","type":10,"lv":1,"desc":"这是一件华贵的暗紫色长袍，袍身绣有磷蛇。在碧游教内，唯有长老职位以上之人方能穿戴。","origin_desc":"碧游教总坛"},"7528":{"id":7528,"name":"匠工短打","type":10,"lv":1,"desc":"这是一件陈旧干练的砍袖短打，袖口裤管早已被洗得泛白毛边。另附一皮革腰包，里面墨斗、小锤、木尺等一应俱全。","origin_desc":"石小鲁专属"},"7529":{"id":7529,"name":"点绛","type":11,"lv":1,"desc":"楚瑶亲手为仰慕的白无常所做的头饰。桃木无华，红带如焰，技法虽然稚嫩朴素，却倾注了她最真挚的心意。","origin_desc":"桃花奇遇奖励"},"7530":{"id":7530,"name":"万念成魔","type":11,"lv":1,"desc":"一念起，十念生，百念焚身，万念成魔。照见过去之执念，攫取尘缘，不肯放舍；托举未来之妄念，彼此撕扯，永不平息。","origin_desc":"极乐谷商店售卖"},"7531":{"id":7531,"name":"虎魄文心甲","type":10,"lv":1,"desc":"这是一套专为儒将所制的软甲，素色的织物上绣有白虎图样，关键部位覆有金属甲片，使其兼具了护甲的功用与常服的轻巧灵动，白袍翻飞时风度翩翩，尽显儒将神采。","origin_desc":"2026五一累充活动获取"},"7532":{"id":7532,"name":"紫螣华裳","type":10,"lv":1,"desc":"这是一件华贵的暗紫色丝袍，袍身绣有磷蛇，传说穿着者可无惧至阳之力的灼烧，行走于烈日之下。","origin_desc":"碧游教总坛"},"7533":{"id":7533,"name":"赤心逐焰衣","type":10,"lv":1,"desc":"“赤心逐烈火，碧血化长虹”此衣以红绸为底，玄布作配，又以金丝绣出火焰纹路，裙袂飞扬之间，正如火焰生生不息，也如那黑暗之中的一点火光，虽前路难行，仍以一点赤心照耀四方。","origin_desc":"活动获取"},"7534":{"id":7534,"name":"壮心不已","type":10,"lv":1,"desc":"「烈士暮年，壮心不已」这是魔教大长老东方朔精心定制的宝衣，华贵却又不失俊雅，鎏金的花纹中蕴藏着东方朔的野望。","origin_desc":"宿敌再临"},"7535":{"id":7535,"name":"夏荷锦衫","type":10,"lv":1,"desc":"这是一件浅碧色的锦衫，清丽的配色宛如一幅清泉流响的画卷，而增加的荷花装饰，更是成为这幅画卷的点睛之笔，在炎炎夏日带来一丝清凉。","origin_desc":""},"7536":{"id":7536,"name":"轻风锦衫","type":10,"lv":1,"desc":"聂风平日里所穿便装。素白衣衫干练简洁，蓝色绸带优雅飘逸，虽是温润如水，但却不掩英姿侠气。","origin_desc":"聂风专属"},"7537":{"id":7537,"name":"渡心魔甲","type":10,"lv":1,"desc":"这是一套散发着邪魅之气的魔甲，玄黑披风飒沓生风，银纹护具覆体藏锋，尽显以心镇魔、孤行江湖的侠者风骨。","origin_desc":""},"7538":{"id":7538,"name":"云缨镇魔衫","type":10,"lv":1,"desc":"流云持光压墨尘，朱缨横断正邪分。此衣以霜白交衫为表，玄墨长裙为底，朱红绦带缠束腰间，划开清浊两道，腰间铜铃随行作响。可谓，凭一身清明风骨，镇身下万千邪魔。","origin_desc":"累充活动获得"},"7698":{"id":7698,"name":"风起衫","type":10,"lv":1,"desc":"这是一套干练的劲装，袖口紧箍，下摆利落，丝毫不会影响各种动作的施展，肩头的披饰既可以日常遮挡风沙，也有暗袋可以放置器物，十分方便。","origin_desc":"无双城"},"7699":{"id":7699,"name":"苍翎踏夜","type":10,"lv":1,"desc":"此衣乃是天隼部落的人最喜爱的衣服样式，兼具御沙、防寒与机动需求，披肩与下摆处虽因风沙中略有磨损，但若是穿着此衣驰骋在大漠之中，便犹如猎隼划过天空一般神骏难名。","origin_desc":"无双城"},"7700":{"id":7700,"name":"无相面","type":12,"lv":1,"desc":"此面具做工普通，同时并没有做出具体的模样，只靠佩戴者赋予它应有的意义。","origin_desc":""},"7701":{"id":7701,"name":"惊惧面","type":12,"lv":1,"desc":"此面具样式古怪，据说曾是为了关押犯人所用，后有一怪人自狱中逃离，却唯独没摘此面具，并将其改良成为其独特标志。","origin_desc":""},"7702":{"id":7702,"name":"赤假面","type":12,"lv":1,"desc":"此面具样式据说参考了一位传说中的英雄，虽与我辈风格不同，但所坚守的正义与爱并无二样。","origin_desc":""},"7703":{"id":7703,"name":"清影面","type":12,"lv":1,"desc":"如水中花，镜中月，虽是表里一体，可又有几人能够分清？","origin_desc":""},"7801":{"id":7801,"name":"风行幕篱","type":11,"lv":1,"desc":"此帽乃是西域特色头饰，此帽以藤条为骨，以上好蚕丝织就帽裙，实在是防风避沙的最佳选择。","origin_desc":""},"7802":{"id":7802,"name":"裂风障","type":11,"lv":1,"desc":"此帽乃是天隼族人遮挡风沙所用，绣有天隼部落的纹章，随风飘荡间，宛若可见猎隼展翅飘摇，鹰击长空。","origin_desc":""}},"papers":{"2500":{"id":2500,"name":"송목 지호 도면","dz_equip":4000,"dz_mat":3012,"dz_num":1,"cost":10,"min_color":2,"max_color":4},"2501":{"id":2501,"name":"송목검 도면","dz_equip":4200,"dz_mat":3012,"dz_num":1,"cost":10,"min_color":2,"max_color":4},"2502":{"id":2502,"name":"송목도 도면","dz_equip":4400,"dz_mat":3012,"dz_num":1,"cost":10,"min_color":2,"max_color":4},"2503":{"id":2503,"name":"송목곤 도면","dz_equip":4600,"dz_mat":3012,"dz_num":1,"cost":10,"min_color":2,"max_color":4},"2504":{"id":2504,"name":"적동 지호 도면","dz_equip":4001,"dz_mat":3022,"dz_num":10,"cost":260,"min_color":2,"max_color":4},"2505":{"id":2505,"name":"청동 장갑 도면","dz_equip":4002,"dz_mat":3022,"dz_num":40,"cost":610,"min_color":2,"max_color":4},"2506":{"id":2506,"name":"흑철 장갑 도면","dz_equip":4003,"dz_mat":3023,"dz_num":20,"cost":920,"min_color":2,"max_color":4},"2507":{"id":2507,"name":"정강 장갑 도면","dz_equip":4004,"dz_mat":3023,"dz_num":50,"cost":2000,"min_color":2,"max_color":4},"2508":{"id":2508,"name":"낭아 장갑 도면","dz_equip":4005,"dz_mat":3023,"dz_num":100,"cost":3990,"min_color":2,"max_color":4},"2509":{"id":2509,"name":"천균 장갑 도면","dz_equip":4006,"dz_mat":3024,"dz_num":80,"cost":7600,"min_color":2,"max_color":4},"2510":{"id":2510,"name":"비홍 장갑 도면","dz_equip":4007,"dz_mat":3024,"dz_num":160,"cost":19000,"min_color":2,"max_color":4},"2511":{"id":2511,"name":"파천 장갑 도면","dz_equip":4008,"dz_mat":3025,"dz_num":100,"cost":34680,"min_color":2,"max_color":4},"2512":{"id":2512,"name":"수라 장갑 도면","dz_equip":4009,"dz_mat":3025,"dz_num":160,"cost":58900,"min_color":2,"max_color":4},"2514":{"id":2514,"name":"적동단검 도면","dz_equip":4201,"dz_mat":3022,"dz_num":10,"cost":270,"min_color":2,"max_color":4},"2515":{"id":2515,"name":"청동검 도면","dz_equip":4202,"dz_mat":3022,"dz_num":40,"cost":640,"min_color":2,"max_color":4},"2516":{"id":2516,"name":"무쇠검 도면","dz_equip":4203,"dz_mat":3023,"dz_num":20,"cost":960,"min_color":2,"max_color":4},"2517":{"id":2517,"name":"정강검 도면","dz_equip":4204,"dz_mat":3023,"dz_num":50,"cost":2100,"min_color":2,"max_color":4},"2518":{"id":2518,"name":"백단검 도면","dz_equip":4205,"dz_mat":3023,"dz_num":100,"cost":4200,"min_color":2,"max_color":4},"2519":{"id":2519,"name":"송문검 도면","dz_equip":4206,"dz_mat":3024,"dz_num":80,"cost":8000,"min_color":2,"max_color":4},"2520":{"id":2520,"name":"청상검 도면","dz_equip":4207,"dz_mat":3024,"dz_num":160,"cost":20000,"min_color":2,"max_color":4},"2521":{"id":2521,"name":"관석검 도면","dz_equip":4208,"dz_mat":3025,"dz_num":100,"cost":36500,"min_color":2,"max_color":4},"2522":{"id":2522,"name":"지수검 도면","dz_equip":4209,"dz_mat":3025,"dz_num":160,"cost":62000,"min_color":2,"max_color":4},"2524":{"id":2524,"name":"적동도 도면","dz_equip":4401,"dz_mat":3022,"dz_num":10,"cost":290,"min_color":2,"max_color":4},"2525":{"id":2525,"name":"청동대도 도면","dz_equip":4402,"dz_mat":3022,"dz_num":40,"cost":670,"min_color":2,"max_color":4},"2526":{"id":2526,"name":"박도 도면","dz_equip":4403,"dz_mat":3023,"dz_num":20,"cost":1000,"min_color":2,"max_color":4},"2527":{"id":2527,"name":"유엽도 도면","dz_equip":4404,"dz_mat":3023,"dz_num":50,"cost":2190,"min_color":2,"max_color":4},"2528":{"id":2528,"name":"오강도 도면","dz_equip":4405,"dz_mat":3023,"dz_num":100,"cost":4370,"min_color":2,"max_color":4},"2529":{"id":2529,"name":"백련도 도면","dz_equip":4406,"dz_mat":3024,"dz_num":80,"cost":8320,"min_color":2,"max_color":4},"2530":{"id":2530,"name":"안령도 도면","dz_equip":4407,"dz_mat":3024,"dz_num":160,"cost":20800,"min_color":2,"max_color":4},"2531":{"id":2531,"name":"팔괘도 도면","dz_equip":4408,"dz_mat":3025,"dz_num":100,"cost":37960,"min_color":2,"max_color":4},"2532":{"id":2532,"name":"천운도 도면","dz_equip":4409,"dz_mat":3025,"dz_num":160,"cost":64480,"min_color":2,"max_color":4},"2534":{"id":2534,"name":"포동목곤 도면","dz_equip":4601,"dz_mat":3022,"dz_num":10,"cost":270,"min_color":2,"max_color":4},"2535":{"id":2535,"name":"숙동곤 도면","dz_equip":4602,"dz_mat":3022,"dz_num":40,"cost":630,"min_color":2,"max_color":4},"2536":{"id":2536,"name":"제미곤 도면","dz_equip":4603,"dz_mat":3023,"dz_num":20,"cost":950,"min_color":2,"max_color":4},"2537":{"id":2537,"name":"단철곤 도면","dz_equip":4604,"dz_mat":3023,"dz_num":50,"cost":2060,"min_color":2,"max_color":4},"2538":{"id":2538,"name":"개산곤 도면","dz_equip":4605,"dz_mat":3023,"dz_num":100,"cost":4120,"min_color":2,"max_color":4},"2539":{"id":2539,"name":"오행곤 도면","dz_equip":4606,"dz_mat":3024,"dz_num":80,"cost":7840,"min_color":2,"max_color":4},"2540":{"id":2540,"name":"자오곤 도면","dz_equip":4607,"dz_mat":3024,"dz_num":160,"cost":19600,"min_color":2,"max_color":4},"2541":{"id":2541,"name":"혼원곤 도면","dz_equip":4608,"dz_mat":3025,"dz_num":100,"cost":35770,"min_color":2,"max_color":4},"2542":{"id":2542,"name":"흑살곤 도면","dz_equip":4609,"dz_mat":3025,"dz_num":160,"cost":62000,"min_color":2,"max_color":4},"2544":{"id":2544,"name":"쇄석 장갑 도면","dz_equip":4011,"dz_mat":3022,"dz_num":18,"cost":400,"min_color":2,"max_color":4},"2545":{"id":2545,"name":"정철장갑","dz_equip":5814,"dz_mat":3023,"dz_num":54,"cost":1680,"min_color":5,"max_color":5},"2546":{"id":2546,"name":"금강장갑","dz_equip":5815,"dz_mat":3024,"dz_num":86,"cost":6680,"min_color":5,"max_color":5},"2547":{"id":2547,"name":"강용장갑","dz_equip":5816,"dz_mat":3025,"dz_num":120,"cost":38500,"min_color":5,"max_color":5},"2548":{"id":2548,"name":"단철선장 도면","dz_equip":5806,"dz_mat":3023,"dz_num":54,"cost":2160,"min_color":5,"max_color":5},"2549":{"id":2549,"name":"금강선장 도면","dz_equip":5807,"dz_mat":3024,"dz_num":86,"cost":6650,"min_color":5,"max_color":5},"2550":{"id":2550,"name":"복마선장 도면","dz_equip":5808,"dz_mat":3025,"dz_num":120,"cost":39200,"min_color":5,"max_color":5},"2551":{"id":2551,"name":"착인도 도면","dz_equip":5901,"dz_mat":3023,"dz_num":54,"cost":2400,"min_color":5,"max_color":5},"2552":{"id":2552,"name":"중참도 도면","dz_equip":5903,"dz_mat":3023,"dz_num":54,"cost":2400,"min_color":5,"max_color":5},"2553":{"id":2553,"name":"파풍도 도면","dz_equip":5902,"dz_mat":3024,"dz_num":86,"cost":8000,"min_color":5,"max_color":5},"2554":{"id":2554,"name":"붕산도 도면","dz_equip":5904,"dz_mat":3024,"dz_num":86,"cost":8000,"min_color":5,"max_color":5},"2555":{"id":2555,"name":"쇄봉 도면","dz_equip":5905,"dz_mat":3025,"dz_num":125,"cost":40000,"min_color":5,"max_color":5},"2556":{"id":2556,"name":"월녀검 도면","dz_equip":5950,"dz_mat":3024,"dz_num":86,"cost":6650,"min_color":5,"max_color":5},"2557":{"id":2557,"name":"영사 장갑 도면","dz_equip":5855,"dz_mat":3023,"dz_num":54,"cost":2180,"min_color":2,"max_color":4},"2558":{"id":2558,"name":"윤상검 도면","dz_equip":5856,"dz_mat":3024,"dz_num":85,"cost":8200,"min_color":2,"max_color":4},"2559":{"id":2559,"name":"축월창 도면","dz_equip":4615,"dz_mat":3023,"dz_num":100,"cost":3600,"min_color":2,"max_color":4},"2560":{"id":2560,"name":"염주 도면","dz_equip":5803,"dz_mat":3023,"dz_num":48,"cost":1280,"min_color":5,"max_color":5},"2561":{"id":2561,"name":"금강 염주 도면","dz_equip":5817,"dz_mat":3024,"dz_num":90,"cost":4500,"min_color":5,"max_color":5},"2562":{"id":2562,"name":"강마 염주 도면","dz_equip":5818,"dz_mat":3025,"dz_num":125,"cost":21000,"min_color":5,"max_color":5},"2563":{"id":2563,"name":"보리 장갑 도면","dz_equip":5821,"dz_mat":3025,"dz_num":180,"cost":60000,"min_color":5,"max_color":5},"2564":{"id":2564,"name":"보리장 도면","dz_equip":5809,"dz_mat":3025,"dz_num":180,"cost":64000,"min_color":5,"max_color":5},"2565":{"id":2565,"name":"자단염주 도면","dz_equip":5820,"dz_mat":3025,"dz_num":180,"cost":42000,"min_color":5,"max_color":5},"2570":{"id":2570,"name":"버드나무창 도면","dz_equip":4613,"dz_mat":3022,"dz_num":10,"cost":278,"min_color":2,"max_color":4},"2571":{"id":2571,"name":"청동창 도면","dz_equip":4614,"dz_mat":3022,"dz_num":40,"cost":650,"min_color":2,"max_color":4},"2572":{"id":2572,"name":"무쇠창 도면","dz_equip":4623,"dz_mat":3023,"dz_num":20,"cost":980,"min_color":2,"max_color":4},"2573":{"id":2573,"name":"점강창 도면","dz_equip":4624,"dz_mat":3023,"dz_num":50,"cost":2140,"min_color":2,"max_color":4},"2574":{"id":2574,"name":"안령창 도면","dz_equip":4625,"dz_mat":3023,"dz_num":100,"cost":4280,"min_color":2,"max_color":4},"2575":{"id":2575,"name":"낙일창 도면","dz_equip":4616,"dz_mat":3024,"dz_num":80,"cost":8160,"min_color":2,"max_color":4},"2576":{"id":2576,"name":"단악창 도면","dz_equip":4617,"dz_mat":3024,"dz_num":160,"cost":20400,"min_color":2,"max_color":4},"2577":{"id":2577,"name":"창란창 도면","dz_equip":4626,"dz_mat":3025,"dz_num":100,"cost":37200,"min_color":2,"max_color":4},"2579":{"id":2579,"name":"한천창 도면","dz_equip":4628,"dz_mat":3026,"dz_num":150,"cost":130560,"min_color":2,"max_color":4},"2580":{"id":2580,"name":"파군 장갑 도면","dz_equip":4019,"dz_mat":3025,"dz_num":160,"cost":60000,"min_color":2,"max_color":4},"2581":{"id":2581,"name":"한월 장갑 도면","dz_equip":4020,"dz_mat":3025,"dz_num":160,"cost":60500,"min_color":2,"max_color":4},"2582":{"id":2582,"name":"손풍검 도면","dz_equip":4220,"dz_mat":3025,"dz_num":160,"cost":63200,"min_color":2,"max_color":4},"2583":{"id":2583,"name":"만인중검 도면","dz_equip":4221,"dz_mat":3025,"dz_num":160,"cost":63500,"min_color":2,"max_color":4},"2584":{"id":2584,"name":"약영도 도면","dz_equip":4420,"dz_mat":3025,"dz_num":160,"cost":63800,"min_color":2,"max_color":4},"2585":{"id":2585,"name":"쇄월중도 도면","dz_equip":4421,"dz_mat":3025,"dz_num":160,"cost":64200,"min_color":2,"max_color":4},"2586":{"id":2586,"name":"쇄허창 도면","dz_equip":4627,"dz_mat":3025,"dz_num":160,"cost":62000,"min_color":2,"max_color":4},"2587":{"id":2587,"name":"탐랑곤 도면","dz_equip":4630,"dz_mat":3025,"dz_num":160,"cost":62500,"min_color":2,"max_color":4},"2600":{"id":2600,"name":"참악 도면","dz_equip":5913,"dz_mat":3025,"dz_num":125,"cost":40000,"min_color":5,"max_color":5},"3401":{"id":3401,"name":"가죽 허리띠 도면","dz_equip":4801,"dz_mat":3032,"dz_num":10,"cost":200,"min_color":2,"max_color":4},"3402":{"id":3402,"name":"늑대 허리띠 도면","dz_equip":4802,"dz_mat":3032,"dz_num":40,"cost":520,"min_color":2,"max_color":4},"3403":{"id":3403,"name":"강철 허리띠 도면","dz_equip":4803,"dz_mat":3033,"dz_num":20,"cost":780,"min_color":2,"max_color":4},"3404":{"id":3404,"name":"협객 허리띠 도면","dz_equip":4804,"dz_mat":3033,"dz_num":50,"cost":1480,"min_color":2,"max_color":4},"3405":{"id":3405,"name":"사상 허리띠 도면","dz_equip":4805,"dz_mat":3033,"dz_num":100,"cost":2500,"min_color":2,"max_color":4},"3406":{"id":3406,"name":"류운 허리띠 도면","dz_equip":4806,"dz_mat":3034,"dz_num":80,"cost":4800,"min_color":2,"max_color":4},"3407":{"id":3407,"name":"적연 허리띠 도면","dz_equip":4807,"dz_mat":3034,"dz_num":160,"cost":12500,"min_color":2,"max_color":4},"3408":{"id":3408,"name":"청운 허리띠 도면","dz_equip":4808,"dz_mat":3035,"dz_num":100,"cost":21400,"min_color":2,"max_color":4},"3409":{"id":3409,"name":"옥형 허리띠 도면","dz_equip":4809,"dz_mat":3035,"dz_num":160,"cost":42500,"min_color":2,"max_color":4},"3411":{"id":3411,"name":"가죽 아대 도면","dz_equip":5001,"dz_mat":3032,"dz_num":10,"cost":125,"min_color":2,"max_color":4},"3412":{"id":3412,"name":"홍동 아대 도면","dz_equip":5002,"dz_mat":3032,"dz_num":40,"cost":320,"min_color":2,"max_color":4},"3413":{"id":3413,"name":"정강비환 도면","dz_equip":5003,"dz_mat":3033,"dz_num":20,"cost":480,"min_color":2,"max_color":4},"3414":{"id":3414,"name":"협객 아대 도면","dz_equip":5004,"dz_mat":3033,"dz_num":50,"cost":840,"min_color":2,"max_color":4},"3415":{"id":3415,"name":"유룡 아대 도면","dz_equip":5005,"dz_mat":3033,"dz_num":100,"cost":1640,"min_color":2,"max_color":4},"3416":{"id":3416,"name":"호예 아대 도면","dz_equip":5006,"dz_mat":3034,"dz_num":80,"cost":2800,"min_color":2,"max_color":4},"3417":{"id":3417,"name":"청명 아대 도면","dz_equip":5007,"dz_mat":3034,"dz_num":160,"cost":7560,"min_color":2,"max_color":4},"3418":{"id":3418,"name":"복마 아대 도면","dz_equip":5008,"dz_mat":3035,"dz_num":100,"cost":14600,"min_color":2,"max_color":4},"3419":{"id":3419,"name":"자미 아대 도면","dz_equip":5009,"dz_mat":3035,"dz_num":160,"cost":25800,"min_color":2,"max_color":4},"3421":{"id":3421,"name":"목면갑 도면","dz_equip":5201,"dz_mat":3032,"dz_num":10,"cost":240,"min_color":2,"max_color":4},"3422":{"id":3422,"name":"피배심 도면","dz_equip":5202,"dz_mat":3032,"dz_num":40,"cost":640,"min_color":2,"max_color":4},"3423":{"id":3423,"name":"호심갑 도면","dz_equip":5203,"dz_mat":3033,"dz_num":20,"cost":860,"min_color":2,"max_color":4},"3424":{"id":3424,"name":"연갑 도면","dz_equip":5204,"dz_mat":3033,"dz_num":50,"cost":1650,"min_color":2,"max_color":4},"3425":{"id":3425,"name":"흑철갑 도면","dz_equip":5205,"dz_mat":3033,"dz_num":100,"cost":3000,"min_color":2,"max_color":4},"3426":{"id":3426,"name":"유리갑 도면","dz_equip":5206,"dz_mat":3034,"dz_num":80,"cost":5840,"min_color":2,"max_color":4},"3427":{"id":3427,"name":"명광갑 도면","dz_equip":5207,"dz_mat":3034,"dz_num":160,"cost":14200,"min_color":2,"max_color":4},"3428":{"id":3428,"name":"금사갑 도면","dz_equip":5208,"dz_mat":3035,"dz_num":100,"cost":24800,"min_color":2,"max_color":4},"3429":{"id":3429,"name":"오잠보갑 도면","dz_equip":5209,"dz_mat":3035,"dz_num":160,"cost":50000,"min_color":2,"max_color":4},"3431":{"id":3431,"name":"철반지 도면","dz_equip":5401,"dz_mat":3022,"dz_num":10,"cost":184,"min_color":2,"max_color":4},"3432":{"id":3432,"name":"황옥계 도면","dz_equip":5402,"dz_mat":3022,"dz_num":40,"cost":490,"min_color":2,"max_color":4},"3433":{"id":3433,"name":"진주 반지 도면","dz_equip":5403,"dz_mat":3023,"dz_num":20,"cost":720,"min_color":2,"max_color":4},"3434":{"id":3434,"name":"흑철 반지 도면","dz_equip":5404,"dz_mat":3023,"dz_num":50,"cost":1200,"min_color":2,"max_color":4},"3435":{"id":3435,"name":"양의계 도면","dz_equip":5405,"dz_mat":3023,"dz_num":100,"cost":2400,"min_color":2,"max_color":4},"3436":{"id":3436,"name":"벽라계 도면","dz_equip":5406,"dz_mat":3024,"dz_num":80,"cost":4500,"min_color":2,"max_color":4},"3437":{"id":3437,"name":"적혈계 도면","dz_equip":5407,"dz_mat":3024,"dz_num":160,"cost":10800,"min_color":2,"max_color":4},"3438":{"id":3438,"name":"자금계 도면","dz_equip":5408,"dz_mat":3025,"dz_num":100,"cost":21000,"min_color":2,"max_color":4},"3439":{"id":3439,"name":"청운반지 도면","dz_equip":5409,"dz_mat":3025,"dz_num":160,"cost":38500,"min_color":2,"max_color":4},"3441":{"id":3441,"name":"호신부 도면","dz_equip":5601,"dz_mat":3022,"dz_num":10,"cost":160,"min_color":2,"max_color":4},"3442":{"id":3442,"name":"옥정추 도면","dz_equip":5602,"dz_mat":3022,"dz_num":40,"cost":400,"min_color":2,"max_color":4},"3443":{"id":3443,"name":"진주추 도면","dz_equip":5603,"dz_mat":3023,"dz_num":20,"cost":600,"min_color":2,"max_color":4},"3444":{"id":3444,"name":"흑철추 도면","dz_equip":5604,"dz_mat":3023,"dz_num":50,"cost":1000,"min_color":2,"max_color":4},"3445":{"id":3445,"name":"양의추 도면","dz_equip":5605,"dz_mat":3023,"dz_num":100,"cost":2100,"min_color":2,"max_color":4},"3446":{"id":3446,"name":"청명옥 도면","dz_equip":5606,"dz_mat":3024,"dz_num":80,"cost":4200,"min_color":2,"max_color":4},"3447":{"id":3447,"name":"무황추 도면","dz_equip":5607,"dz_mat":3024,"dz_num":160,"cost":10560,"min_color":2,"max_color":4},"3448":{"id":3448,"name":"칠성부 도면","dz_equip":5608,"dz_mat":3025,"dz_num":100,"cost":20000,"min_color":2,"max_color":4},"3449":{"id":3449,"name":"청운추 도면","dz_equip":5609,"dz_mat":3025,"dz_num":160,"cost":36000,"min_color":2,"max_color":4},"3451":{"id":3451,"name":"비단 아대 도면","dz_equip":5958,"dz_mat":3033,"dz_num":54,"cost":840,"min_color":5,"max_color":5},"3452":{"id":3452,"name":"운연 허리띠 도면","dz_equip":5959,"dz_mat":3034,"dz_num":86,"cost":4200,"min_color":5,"max_color":5},"3453":{"id":3453,"name":"경운보갑 도면","dz_equip":5960,"dz_mat":3035,"dz_num":125,"cost":28400,"min_color":5,"max_color":5},"3454":{"id":3454,"name":"길달 허리띠 도면","dz_equip":4811,"dz_mat":3035,"dz_num":160,"cost":43000,"min_color":2,"max_color":4},"3455":{"id":3455,"name":"흑묵 허리띠 도면","dz_equip":4812,"dz_mat":3035,"dz_num":160,"cost":42800,"min_color":2,"max_color":4},"3456":{"id":3456,"name":"우스 아대 도면","dz_equip":5015,"dz_mat":3035,"dz_num":160,"cost":25900,"min_color":2,"max_color":4},"3457":{"id":3457,"name":"월선 아대 도면","dz_equip":5016,"dz_mat":3035,"dz_num":160,"cost":26780,"min_color":2,"max_color":4},"3458":{"id":3458,"name":"호여목갑 도면","dz_equip":5213,"dz_mat":3035,"dz_num":160,"cost":51020,"min_color":2,"max_color":4},"3459":{"id":3459,"name":"현정연갑 도면","dz_equip":5214,"dz_mat":3035,"dz_num":160,"cost":51200,"min_color":2,"max_color":4},"3460":{"id":3460,"name":"소부반지 도면","dz_equip":5420,"dz_mat":3025,"dz_num":160,"cost":38100,"min_color":2,"max_color":4},"3461":{"id":3461,"name":"기목각추 도면","dz_equip":5616,"dz_mat":3025,"dz_num":160,"cost":36500,"min_color":2,"max_color":4},"3462":{"id":3462,"name":"노군부 도면","dz_equip":5862,"dz_mat":3025,"dz_num":180,"cost":40000,"min_color":5,"max_color":5},"3463":{"id":3463,"name":"현신갑 도면","dz_equip":5863,"dz_mat":3035,"dz_num":180,"cost":56000,"min_color":5,"max_color":5},"3464":{"id":3464,"name":"천운장갑 도면","dz_equip":5966,"dz_mat":3024,"dz_num":90,"cost":8000,"min_color":5,"max_color":5},"3465":{"id":3465,"name":"잔월장투 도면","dz_equip":5968,"dz_mat":3025,"dz_num":200,"cost":68900,"min_color":5,"max_color":5},"3466":{"id":3466,"name":"건곤검 도면","dz_equip":5865,"dz_mat":3025,"dz_num":180,"cost":68000,"min_color":5,"max_color":5},"3467":{"id":3467,"name":"무상장검 도면","dz_equip":5969,"dz_mat":3025,"dz_num":200,"cost":73000,"min_color":5,"max_color":5},"3468":{"id":3468,"name":"흑랑검 도면","dz_equip":4222,"dz_mat":3025,"dz_num":180,"cost":50000,"min_color":5,"max_color":5},"3469":{"id":3469,"name":"어린갑 도면","dz_equip":5216,"dz_mat":3034,"dz_num":100,"cost":14000,"min_color":5,"max_color":5},"3470":{"id":3470,"name":"쌍룡창 도면","dz_equip":4631,"dz_mat":3024,"dz_num":160,"cost":16000,"min_color":5,"max_color":5},"3471":{"id":3471,"name":"대승연갑 도면","dz_equip":5215,"dz_mat":3035,"dz_num":160,"cost":45000,"min_color":5,"max_color":5},"3472":{"id":3472,"name":"경려아대 도면","dz_equip":5704,"dz_mat":3035,"dz_num":160,"cost":38000,"min_color":5,"max_color":5},"3473":{"id":3473,"name":"장검허리띠 도면","dz_equip":5705,"dz_mat":3035,"dz_num":160,"cost":40000,"min_color":5,"max_color":5},"3474":{"id":3474,"name":"개왕갑 도면","dz_equip":5706,"dz_mat":3035,"dz_num":160,"cost":42000,"min_color":5,"max_color":5},"3475":{"id":3475,"name":"묵침창 도면","dz_equip":4632,"dz_mat":3025,"dz_num":200,"cost":81000,"min_color":5,"max_color":5},"3478":{"id":3478,"name":"염화계 도면","dz_equip":5758,"dz_mat":3025,"dz_num":160,"cost":38500,"min_color":5,"max_color":5},"3479":{"id":3479,"name":"연혼등 도면","dz_equip":5759,"dz_mat":3025,"dz_num":160,"cost":36000,"min_color":5,"max_color":5},"3480":{"id":3480,"name":"설화적룡갑 도안","dz_equip":5760,"dz_mat":3035,"dz_num":160,"cost":40000,"min_color":5,"max_color":5},"6726":{"id":6726,"name":"낭창 도면","dz_equip":6915,"dz_mat":6729,"dz_num":1,"cost":169000,"min_color":5,"max_color":5},"6849":{"id":6849,"name":"자양검 도면","dz_equip":7283,"dz_mat":3025,"dz_num":300,"cost":99000,"min_color":5,"max_color":5},"9243":{"id":9243,"name":"영호 도면","dz_equip":5021,"dz_mat":3036,"dz_num":150,"cost":80000,"min_color":5,"max_color":5},"9274":{"id":9274,"name":"월접패 도면","dz_equip":5632,"dz_mat":3036,"dz_num":150,"cost":80000,"min_color":5,"max_color":5}},"craftsman":{"30050":{"id":30050,"name":"장철공","place":"망우촌","zhi":"dazao","cost":100,"shouyi":[150,800,50,0],"pf":[2500,2501,2502,2503],"tx":null,"tx2":null},"30200":{"id":30200,"name":"호철공","place":"남양도 대장간","zhi":"dazao","cost":500,"shouyi":[100,600,250,50],"pf":[2504,2544,2514,2524,2534,2570,3431,3441],"tx":[["atk_add",20,7]],"tx2":null},"30210":{"id":30210,"name":"진삼희","place":"남양도 수장","zhi":"fengzhi","cost":500,"shouyi":[100,600,250,50],"pf":[3401,3411,3421],"tx":[["def_add",20,7]],"tx2":null},"30430":{"id":30430,"name":"이철공","place":"낙양 대장간","zhi":"dazao","cost":1000,"shouyi":[0,600,300,100],"pf":[2505,2515,2525,2535,2571,3432,3442],"tx":[["atk_add",35,7]],"tx2":null},"30480":{"id":30480,"name":"홍라","place":"낙양 수장","zhi":"fengzhi","cost":1000,"shouyi":[0,600,300,80],"pf":[3402,3412,3422],"tx":[["def_add",50,7]],"tx2":null},"30643":{"id":30643,"name":"철공 스님","place":"소림사","zhi":"dazao","cost":2000,"shouyi":[0,510,340,150],"pf":[2504,2505,2506,2534,2535,2536],"tx":[["con",5,9]],"tx2":null},"30682":{"id":30682,"name":"철팔귀장","place":"천도문","zhi":"dazao","cost":2500,"shouyi":[0,510,350,140],"pf":[2514,2515,2516,2524,2525,2526],"tx":[["str",5,10],["atk",50,5]],"tx2":null},"30870":{"id":30870,"name":"심운지","place":"고소 수장","zhi":"fengzhi","cost":1500,"shouyi":[0,600,300,100],"pf":[3403,3413,3423],"tx":[["def_add",100,7]],"tx2":null},"30876":{"id":30876,"name":"노삼통","place":"고소 대장간","zhi":"dazao","cost":1500,"shouyi":[0,600,300,100],"pf":[2506,2516,2526,2536,2572,3433,3443],"tx":[["str",4,7]],"tx2":null},"30950":{"id":30950,"name":"공거","place":"주련사","zhi":"dazao","cost":100000,"shouyi":[0,0,400,600],"pf":[],"tx":null,"tx2":null},"30964":{"id":30964,"name":"후 주인","place":"봉명집 수장","zhi":"fengzhi","cost":1000,"shouyi":[0,600,300,100],"pf":[3402,3412,3422],"tx":[["hp_add",120,7]],"tx2":null},"31230":{"id":31230,"name":"월수","place":"영월궁","zhi":"fengzhi","cost":2000,"shouyi":[0,510,350,140],"pf":[3422,3423,3424,3402,3403,3404,3412,3413,3414],"tx":[["dex",5,8],["dmg_off",0.02,1]],"tx2":null},"32101":{"id":32101,"name":"철공","place":"용천진 대장간","zhi":"dazao","cost":2000,"shouyi":[0,600,300,100],"pf":[2507,2517,2527,2537,2573,3434,3444],"tx":[["atk_add",45,7]],"tx2":null},"32175":{"id":32175,"name":"운수인","place":"십방집 수장","zhi":"fengzhi","cost":2000,"shouyi":[0,600,300,100],"pf":[3409,3419,3429],"tx":[["def_add",270,4],["hp",360,4],["dmg_off",0.01,1]],"tx2":null},"32180":{"id":32180,"name":"완철공","place":"십방집 대장간","zhi":"dazao","cost":2000,"shouyi":[0,600,300,100],"pf":[2580,2581,2582,2583,2584,2585,2586,2587,3439,3449],"tx":null,"tx2":null},"32256":{"id":32256,"name":"베키아","place":"새북 수장","zhi":"fengzhi","cost":2000,"shouyi":[0,600,300,100],"pf":[3454,3456,3458],"tx":[["def_add",290,4],["hp",380,4],["dmg_off",0.01,1]],"tx2":null},"32705":{"id":32705,"name":"문인철","place":"천주 대장간","zhi":"dazao","cost":2500,"shouyi":[0,600,300,100],"pf":[2508,2509,2518,2519,2528,2529,2538,2574,2539,2575,3435,3436,3445,3446],"tx":[["atk_add",50,7]],"tx2":null},"32895":{"id":32895,"name":"백부인","place":"성도 수장","zhi":"fengzhi","cost":3000,"shouyi":[0,600,300,100],"pf":[3407,3408,3417,3418,3427,3428],"tx":[["def_add",210,4],["hp",260,4],["dmg_off",0.01,1]],"tx2":null},"33600":{"id":33600,"name":"당철공","place":"유주 대장간","zhi":"dazao","cost":3000,"shouyi":[0,600,300,100],"pf":[2510,2511,2520,2521,2530,2531,2540,2576,2541,2577,3437,3438,3447,3448],"tx":[["str",5,7]],"tx2":null},"33610":{"id":33610,"name":"수이모","place":"유주 수장","zhi":"fengzhi","cost":2500,"shouyi":[0,600,300,100],"pf":[3405,3406,3415,3416,3425,3426],"tx":[["def_add",170,4],["hp",220,4]],"tx2":null},"34055":{"id":34055,"name":"묘금희","place":"항주 수장","zhi":"fengzhi","cost":2000,"shouyi":[0,600,300,100],"pf":[3404,3414,3424],"tx":[["def_add",150,4],["hp",200,4]],"tx2":null},"35902":{"id":35902,"name":"목 주인","place":"무쌍성 의복점","zhi":"fengzhi","cost":2000,"shouyi":[0,600,300,100],"pf":[3409,3454,3419,3456,3429,3458],"tx":[["def_add",300,4],["hp",400,4],["dmg_off",0.01,1]],"tx2":null},"35904":{"id":35904,"name":"조소로","place":"무쌍성 대장간","zhi":"dazao","cost":2500,"shouyi":[0,600,300,100],"pf":[2580,2581,2582,2583,2584,2585,2586,2587,3439,3449],"tx":[["str",4,7],["con",5,9]],"tx2":null},"40520":{"id":40520,"name":"자금용로","place":"주검산장","zhi":"dazao","cost":0,"shouyi":[0,440,380,180],"pf":[2509,2510,2511,2580,2581,2519,2520,2521,2582,2583,2529,2530,2531,2584,2585,2539,2540,2541,2575,2576,2577,2586,2587],"tx":null,"tx2":[["str",3,1,9],["atk",15,6,6],["mp_f",1,1,3]]},"40800":{"id":40800,"name":"석노","place":"검왕각","zhi":"dazao","cost":2500,"shouyi":[0,510,340,150],"pf":[2514,2515,2516,2517,2518,2519,2520,2521,2582,2583],"tx":[["hit",110,15],["str",5,10],["atk",50,5]],"tx2":null},"50328":{"id":50328,"name":"왕철장","place":"창주","zhi":"dazao","cost":2500,"shouyi":[0,600,300,100],"pf":[2580,2581,2582,2583,2584,2585,2586,2587,3439,3449],"tx":null,"tx2":null},"52007":{"id":52007,"name":"김예","place":"항산파","zhi":"dazao","cost":2500,"shouyi":[0,510,340,150],"pf":[2580,2581,2582,2583,2584,2585,2586,2587,3439,3449],"tx":[["int",5,10],["atk_add",50,5]],"tx2":null},"52017":{"id":52017,"name":"항산 철공","place":"항산파","zhi":"dazao","cost":2500,"shouyi":[0,510,340,150],"pf":[2580,2581,2582,2583,2584,2585,2586,2587,3439,3449],"tx":[["int",5,10],["atk_add",50,5]],"tx2":null}},"special":{"2000":{"id":2000,"part":[1,2,3,4,8,9],"prop":[["atk_add",100]],"lvs":{"lv10":5,"lv30":13,"lv1":4,"lv50":25,"lv70":41,"lv80":52,"lv90":66,"lv100":84,"lv60":32,"lv40":18,"lv20":8},"name":"청금석"},"2001":{"id":2001,"part":[1,2,3,4,8,9],"prop":[["def_ign",100]],"lvs":{"lv10":0.02,"lv30":0.03,"lv1":0.02,"lv50":0.03,"lv70":0.03,"lv80":0.04,"lv90":0.04,"lv100":0.04,"lv60":0.03,"lv40":0.03,"lv20":0.03},"name":"흑옥정"},"2002":{"id":2002,"part":[1,2,3,4,8,9],"prop":[["hit_add",50],["parry_add",50]],"lvs":{"lv1":[4,3],"lv10":[5,4],"lv20":[7,6],"lv30":[12,10],"lv40":[18,15],"lv50":[22,19],"lv60":[26,22],"lv70":[32,27],"lv80":[38,32],"lv90":[47,40],"lv100":[65,56]},"name":"칠성암"},"2003":{"id":2003,"part":[5,6,7],"prop":[["speed_add",50],["dodge_add",50]],"lvs":{"lv1":[5,5],"lv10":[7,7],"lv20":[11,11],"lv30":[17,17],"lv40":[25,25],"lv50":[32,32],"lv60":[37,37],"lv70":[45,45],"lv80":[54,54],"lv90":[67,67],"lv100":[93,93]},"name":"풍온주"},"2004":{"id":2004,"part":[5,6,7],"prop":[["hp_add",60],["hp_back",40]],"lvs":{"lv1":[13,2],"lv10":[19,2],"lv20":[40,5],"lv30":[65,8],"lv40":[96,12],"lv50":[132,16],"lv60":[177,22],"lv70":[239,27],"lv80":[319,35],"lv90":[423,43],"lv100":[557,55]},"name":"월광석"},"2005":{"id":2005,"part":[1,2,3,4,8,9],"prop":[["blood",100]],"lvs":{"lv10":0.02,"lv30":0.02,"lv1":0.01,"lv50":0.03,"lv70":0.03,"lv80":0.03,"lv90":0.04,"lv100":0.04,"lv60":0.03,"lv40":0.02,"lv20":0.02},"name":"혈정"},"2006":{"id":2006,"part":[5,6,7],"prop":[["def_add",100]],"lvs":{"lv10":10,"lv30":32,"lv1":8,"lv50":62,"lv70":109,"lv80":141,"lv90":183,"lv100":240,"lv60":83,"lv40":46,"lv20":20},"name":"얼음잠사"},"2020":{"id":2020,"part":[1,2,3,4,8,9],"prop":[["atk_add",100]],"lvs":{"lv10":8,"lv30":22,"lv1":6,"lv50":41,"lv70":68,"lv80":86,"lv90":109,"lv100":140,"lv60":53,"lv40":31,"lv20":14},"name":"운철"},"2021":{"id":2021,"part":[1,2,3,4,8,9],"prop":[["def_ign",100]],"lvs":{"lv10":0.03,"lv30":0.04,"lv1":0.03,"lv50":0.04,"lv70":0.05,"lv80":0.05,"lv90":0.05,"lv100":0.05,"lv60":0.04,"lv40":0.04,"lv20":0.04},"name":"용골"},"2022":{"id":2022,"part":[5,6,7],"prop":[["hp_back",100]],"lvs":{"lv10":5,"lv30":13,"lv1":2,"lv50":27,"lv70":46,"lv80":58,"lv90":76,"lv100":94,"lv60":36,"lv40":20,"lv20":8},"name":"한사옥죽"},"2023":{"id":2023,"part":[5,6,7],"prop":[["mp_f",100]],"lvs":{"lv10":6,"lv30":8,"lv1":5,"lv50":11,"lv70":13,"lv80":14,"lv90":15,"lv100":16,"lv60":12,"lv40":10,"lv20":7},"name":"자옥수"},"2024":{"id":2024,"part":[1,2,3,4,8,9],"prop":[["blood",100]],"lvs":{"lv10":0.03,"lv30":0.03,"lv1":0.02,"lv50":0.04,"lv70":0.04,"lv80":0.04,"lv90":0.05,"lv100":0.05,"lv60":0.04,"lv40":0.03,"lv20":0.03},"name":"혈보제"},"2025":{"id":2025,"part":[8,9],"prop":[["mp_back",100]],"lvs":{"lv10":1,"lv30":1,"lv1":1,"lv50":1,"lv70":1,"lv80":1,"lv90":1,"lv100":1,"lv60":1,"lv40":1,"lv20":1},"name":"선천석"},"2026":{"id":2026,"part":[5,6,7],"prop":[["def_add",100]],"lvs":{"lv10":16,"lv30":54,"lv1":12,"lv50":104,"lv70":181,"lv80":236,"lv90":300,"lv100":420,"lv60":138,"lv40":77,"lv20":34},"name":"용린"},"6728":{"id":6728,"part":[],"prop":[["stick_add",100]],"lvs":{"lv10":0.04,"lv30":0.04,"lv1":0.04,"lv50":0.04,"lv70":0.04,"lv80":0.04,"lv90":0.04,"lv100":0.04,"lv60":0.04,"lv40":0.04,"lv20":0.04},"name":"한목심"},"6803":{"id":6803,"part":[],"prop":[["mp_back",100]],"lvs":{"lv10":1,"lv30":1,"lv1":1,"lv50":1,"lv70":1,"lv80":1,"lv90":1,"lv100":1,"lv60":1,"lv40":1,"lv20":1},"name":"해백옥"},"6836":{"id":6836,"part":[],"prop":[["po_parry",100]],"lvs":{"lv10":0.02,"lv30":0.02,"lv1":0.02,"lv50":0.02,"lv70":0.02,"lv80":0.02,"lv90":0.02,"lv100":0.02,"lv60":0.02,"lv40":0.02,"lv20":0.02},"name":"송화석"},"6869":{"id":6869,"part":[],"prop":[["po_dodge",100]],"lvs":{"lv10":0.02,"lv30":0.02,"lv1":0.02,"lv50":0.02,"lv70":0.02,"lv80":0.02,"lv90":0.02,"lv100":0.02,"lv60":0.02,"lv40":0.02,"lv20":0.02},"name":"천년한철"},"6870":{"id":6870,"part":[],"prop":[["speed_add",50],["dodge_add",50]],"lvs":{"lv1":[14,14],"lv10":[18,18],"lv20":[26,26],"lv30":[36,36],"lv40":[46,46],"lv50":[54,54],"lv60":[65,65],"lv70":[77,77],"lv80":[90,90],"lv90":[103,103],"lv100":[136,136]},"name":"비옥주"},"6884":{"id":6884,"part":[],"prop":[["dmg_off",100]],"lvs":{"lv10":0.02,"lv30":0.02,"lv1":0.02,"lv50":0.02,"lv70":0.02,"lv80":0.02,"lv90":0.02,"lv100":0.02,"lv60":0.02,"lv40":0.02,"lv20":0.02},"name":"불각"},"8825":{"id":8825,"part":[],"prop":[["neij",100]],"lvs":{"lv100":150},"name":"적석수"},"8826":{"id":8826,"part":[],"prop":[["gangqi",100]],"lvs":{"lv100":100},"name":"석순심"}},"qianghua":{"1":{"lv":1,"qhcd":0.008,"costs":{"1":{"mat":3027,"num":2,"silver":25},"2":{"mat":3027,"num":2,"silver":35},"3":{"mat":3027,"num":4,"silver":55},"4":{"mat":3027,"num":8,"silver":115},"5":{"mat":3027,"num":32,"silver":305},"6":{"mat":3027,"num":80,"silver":980},"7":{"mat":3027,"num":210,"silver":1700},"8":{"mat":3027,"num":434,"silver":4000},"9":{"mat":3027,"num":1080,"silver":9740},"10":{"mat":3027,"num":1560,"silver":21520},"11":{"mat":3027,"num":1560,"silver":21520}}},"2":{"lv":2,"qhcd":0.009,"costs":{"1":{"mat":3027,"num":4,"silver":30},"2":{"mat":3027,"num":4,"silver":45},"3":{"mat":3027,"num":6,"silver":70},"4":{"mat":3027,"num":12,"silver":140},"5":{"mat":3027,"num":40,"silver":365},"6":{"mat":3027,"num":96,"silver":1170},"7":{"mat":3027,"num":242,"silver":2040},"8":{"mat":3027,"num":530,"silver":4810},"9":{"mat":3027,"num":1208,"silver":11690},"10":{"mat":3027,"num":1840,"silver":25820},"11":{"mat":3027,"num":1840,"silver":25820}}},"3":{"lv":3,"qhcd":0.01,"costs":{"1":{"mat":3027,"num":6,"silver":35},"2":{"mat":3027,"num":6,"silver":50},"3":{"mat":3027,"num":8,"silver":80},"4":{"mat":3027,"num":16,"silver":165},"5":{"mat":3027,"num":48,"silver":425},"6":{"mat":3027,"num":112,"silver":1370},"7":{"mat":3027,"num":274,"silver":2380},"8":{"mat":3027,"num":626,"silver":5610},"9":{"mat":3027,"num":1336,"silver":13640},"10":{"mat":3028,"num":560,"silver":30120},"11":{"mat":3028,"num":560,"silver":30120}}},"4":{"lv":4,"qhcd":0.01,"costs":{"1":{"mat":3027,"num":8,"silver":40},"2":{"mat":3027,"num":8,"silver":60},"3":{"mat":3027,"num":10,"silver":95},"4":{"mat":3027,"num":20,"silver":195},"5":{"mat":3027,"num":56,"silver":515},"6":{"mat":3027,"num":128,"silver":1640},"7":{"mat":3027,"num":306,"silver":2860},"8":{"mat":3027,"num":722,"silver":6730},"9":{"mat":3028,"num":256,"silver":16370},"10":{"mat":3028,"num":708,"silver":36150},"11":{"mat":3028,"num":708,"silver":36150}}},"5":{"lv":5,"qhcd":0.01,"costs":{"1":{"mat":3027,"num":10,"silver":45},"2":{"mat":3027,"num":10,"silver":65},"3":{"mat":3027,"num":12,"silver":110},"4":{"mat":3027,"num":24,"silver":225},"5":{"mat":3027,"num":64,"silver":585},"6":{"mat":3027,"num":144,"silver":1880},"7":{"mat":3027,"num":338,"silver":3270},"8":{"mat":3028,"num":160,"silver":7690},"9":{"mat":3028,"num":352,"silver":18710},"10":{"mat":3028,"num":856,"silver":41320},"11":{"mat":3028,"num":856,"silver":41320}}},"6":{"lv":6,"qhcd":0.01,"costs":{"1":{"mat":3027,"num":12,"silver":50},"2":{"mat":3027,"num":12,"silver":75},"3":{"mat":3027,"num":14,"silver":125},"4":{"mat":3027,"num":28,"silver":255},"5":{"mat":3027,"num":72,"silver":660},"6":{"mat":3027,"num":160,"silver":2110},"7":{"mat":3028,"num":78,"silver":3680},"8":{"mat":3028,"num":192,"silver":8660},"9":{"mat":3028,"num":448,"silver":21050},"10":{"mat":3028,"num":1004,"silver":46480},"11":{"mat":3028,"num":1004,"silver":46480}}},"7":{"lv":7,"qhcd":0.011,"costs":{"1":{"mat":3027,"num":14,"silver":55},"2":{"mat":3027,"num":14,"silver":80},"3":{"mat":3027,"num":16,"silver":140},"4":{"mat":3027,"num":32,"silver":285},"5":{"mat":3027,"num":80,"silver":735},"6":{"mat":3028,"num":42,"silver":2350},"7":{"mat":3028,"num":102,"silver":4090},"8":{"mat":3028,"num":224,"silver":9620},"9":{"mat":3028,"num":544,"silver":23390},"10":{"mat":3029,"num":256,"silver":51650},"11":{"mat":3029,"num":256,"silver":51650}}},"8":{"lv":8,"qhcd":0.012,"costs":{"1":{"mat":3027,"num":16,"silver":60},"2":{"mat":3027,"num":16,"silver":90},"3":{"mat":3027,"num":18,"silver":150},"4":{"mat":3028,"num":36,"silver":305},"5":{"mat":3028,"num":24,"silver":795},"6":{"mat":3028,"num":54,"silver":2550},"7":{"mat":3028,"num":126,"silver":4430},"8":{"mat":3028,"num":256,"silver":10420},"9":{"mat":3029,"num":100,"silver":25330},"10":{"mat":3029,"num":320,"silver":55950},"11":{"mat":3029,"num":320,"silver":55950}}},"9":{"lv":9,"qhcd":0.013,"costs":{"1":{"mat":3027,"num":18,"silver":65},"2":{"mat":3027,"num":18,"silver":95},"3":{"mat":3027,"num":20,"silver":170},"4":{"mat":3028,"num":10,"silver":340},"5":{"mat":3028,"num":30,"silver":880},"6":{"mat":3028,"num":66,"silver":2820},"7":{"mat":3028,"num":150,"silver":4910},"8":{"mat":3029,"num":32,"silver":11540},"9":{"mat":3029,"num":132,"silver":28060},"10":{"mat":3029,"num":384,"silver":61980},"11":{"mat":3029,"num":384,"silver":61980}}},"10":{"lv":10,"qhcd":0.014,"costs":{"1":{"mat":3027,"num":20,"silver":70},"2":{"mat":3027,"num":20,"silver":105},"3":{"mat":3028,"num":4,"silver":185},"4":{"mat":3028,"num":14,"silver":370},"5":{"mat":3028,"num":36,"silver":955},"6":{"mat":3028,"num":78,"silver":3060},"7":{"mat":3029,"num":16,"silver":5320},"8":{"mat":3029,"num":60,"silver":12510},"9":{"mat":3029,"num":164,"silver":30400},"10":{"mat":3029,"num":448,"silver":67140},"11":{"mat":3029,"num":448,"silver":67140}}},"11":{"lv":11,"qhcd":0.015,"costs":{"1":{"mat":3028,"num":2,"silver":75},"2":{"mat":3028,"num":2,"silver":110},"3":{"mat":3028,"num":6,"silver":190},"4":{"mat":3028,"num":18,"silver":385},"5":{"mat":3028,"num":42,"silver":1005},"6":{"mat":3029,"num":12,"silver":3210},"7":{"mat":3029,"num":32,"silver":5590},"8":{"mat":3029,"num":88,"silver":13150},"9":{"mat":3029,"num":196,"silver":31960},"10":{"mat":3030,"num":64,"silver":70580},"11":{"mat":3030,"num":64,"silver":70580}}},"12":{"lv":12,"qhcd":0.016,"costs":{"1":{"mat":3028,"num":4,"silver":80},"2":{"mat":3028,"num":4,"silver":120},"3":{"mat":3028,"num":8,"silver":205},"4":{"mat":3028,"num":22,"silver":415},"5":{"mat":3029,"num":6,"silver":1075},"6":{"mat":3029,"num":20,"silver":3450},"7":{"mat":3029,"num":48,"silver":6000},"8":{"mat":3029,"num":116,"silver":14110},"9":{"mat":3030,"num":16,"silver":34300},"10":{"mat":3030,"num":80,"silver":75750},"11":{"mat":3030,"num":80,"silver":75750}}},"13":{"lv":13,"qhcd":0.018,"costs":{"1":{"mat":3028,"num":6,"silver":85},"2":{"mat":3028,"num":6,"silver":125},"3":{"mat":3028,"num":10,"silver":225},"4":{"mat":3029,"num":6,"silver":455},"5":{"mat":3029,"num":10,"silver":1175},"6":{"mat":3029,"num":28,"silver":3760},"7":{"mat":3029,"num":64,"silver":6550},"8":{"mat":3030,"num":12,"silver":15390},"9":{"mat":3030,"num":32,"silver":37420},"10":{"mat":3030,"num":96,"silver":82640},"11":{"mat":3030,"num":96,"silver":82640}}},"14":{"lv":14,"qhcd":0.019,"costs":{"1":{"mat":3028,"num":8,"silver":90},"2":{"mat":3028,"num":8,"silver":135},"3":{"mat":3029,"num":4,"silver":245},"4":{"mat":3029,"num":8,"silver":495},"5":{"mat":3029,"num":14,"silver":1285},"6":{"mat":3029,"num":36,"silver":4120},"7":{"mat":3030,"num":8,"silver":7160},"8":{"mat":3030,"num":18,"silver":16840},"9":{"mat":3030,"num":48,"silver":40930},"10":{"mat":3030,"num":112,"silver":90380},"11":{"mat":3030,"num":112,"silver":90380}}},"15":{"lv":15,"qhcd":0.025,"costs":{"1":{"mat":3029,"num":2,"silver":100},"2":{"mat":3029,"num":2,"silver":150},"3":{"mat":3029,"num":6,"silver":285},"4":{"mat":3029,"num":10,"silver":570},"5":{"mat":3029,"num":18,"silver":1470},"6":{"mat":3030,"num":8,"silver":4700},"7":{"mat":3030,"num":16,"silver":8190},"8":{"mat":3030,"num":24,"silver":19240},"9":{"mat":3030,"num":64,"silver":46780},"10":{"mat":3030,"num":128,"silver":103300},"11":{"mat":3030,"num":128,"silver":103300}}}},"itemNames":{"2000":"청금석","2001":"흑옥정","2002":"칠성암","2003":"풍온주","2004":"월광석","2005":"혈정","2006":"얼음잠사","2020":"운철","2021":"용골","2022":"한사옥죽","2023":"자옥수","2024":"혈보제","2025":"선천석","2026":"용린","3012":"소나무","3022":"적동","3023":"흑철","3024":"설은","3025":"자금","3026":"곤오석","3032":"노끈","3033":"솜","3034":"잠사","3035":"오루","3036":"청선익","6728":"한목심","6729":"풍식운철","6803":"해백옥","6836":"송화석","6869":"천년한철","6870":"비옥주","6884":"불각","8825":"적석수","8826":"석순심"},"propNames":{"atk":"공격","def":"방어","hit":"명중","hp":"기혈","speed":"속도","dodge":"회피","parry":"막기","neijin":"내경","gq_base":"강기","atk_add":"공격","hit_add":"명중","def_add":"방어","hp_add":"기혈","speed_add":"속도","dodge_add":"회피","parry_add":"막기","def_ign":"관통","unarmed_add":"권법","sword_add":"검법","blade_add":"도법","stick_add":"창곤","hp_back":"기혈 회복","mp_back":"집기","mp_f":"진원","dmg_off":"피해면역","dmg_ref":"피해반사","blood":"흡혈","renxing":"인내","po_parry":"막기파기","po_dodge":"회피파기","atk_extend":"공격범위","xx_prob":"치명타 확률","xx_crit":"치명타 피해","gangqi":"강기","neij":"내경","str":"팔힘","con":"근골","dex":"신법","int":"내식"},"colorNames":{"1":"흰색","2":"녹색","3":"파란색","4":"자색","5":"주황색","6":"붉은색"},"typeNames":{"1":"권갑","2":"도","3":"검","4":"창곤","5":"허리띠","6":"아대","7":"내갑","8":"반지","9":"옥추","10":"의상","11":"머리장식","12":"장신구"}};


 window.EQUIP_DATA=EQUIP_DATA;
 
/* equip.js */

const KO_NPC_NAMES = {"30050": "망우촌 · 장철공", "30200": "남양도 대장간 · 호철공", "30210": "남양도 수장 · 진삼희", "30430": "낙양 대장간 · 이철공", "30480": "낙양 수장 · 홍라", "30643": "소림사 · 철공 스님", "30682": "천도문 · 철팔귀장", "30870": "고소 수장 · 심운지", "30876": "고소 대장간 · 노삼통", "30950": "주련사 · 공거", "30964": "봉명집 수장 · 후 주인", "31230": "영월궁 · 월수", "32101": "용천진 대장간 · 철공", "32175": "십방집 수장 · 운수인", "32180": "십방집 대장간 · 완철공", "32256": "새북 수장 · 베키아", "32705": "천주 대장간 · 문인철", "32895": "성도 수장 · 백부인", "33600": "유주 대장간 · 당철공", "33610": "유주 수장 · 수이모", "34055": "항주 수장 · 묘금희", "35902": "무쌍성 의복점 · 목 주인", "35904": "무쌍성 대장간 · 조소로", "40520": "주검산장 · 자금용로", "40800": "검왕각 · 석노", "50328": "창주 · 왕철장", "52007": "항산파 · 김예", "52017": "항산파 · 항산 철공"};
const KO_PAPER_NAMES = {"2500": "송목 지호 도면", "2501": "송목검 도면", "2502": "송목도 도면", "2503": "송목곤 도면", "2504": "적동 지호 도면", "2505": "청동 장갑 도면", "2506": "흑철 장갑 도면", "2507": "정강 장갑 도면", "2508": "낭아 장갑 도면", "2509": "천균 장갑 도면", "2510": "비홍 장갑 도면", "2511": "파천 장갑 도면", "2512": "수라 장갑 도면", "2514": "적동단검 도면", "2515": "청동검 도면", "2516": "무쇠검 도면", "2517": "정강검 도면", "2518": "백단검 도면", "2519": "송문검 도면", "2520": "청상검 도면", "2521": "관석검 도면", "2522": "지수검 도면", "2524": "적동도 도면", "2525": "청동대도 도면", "2526": "박도 도면", "2527": "유엽도 도면", "2528": "오강도 도면", "2529": "백련도 도면", "2530": "안령도 도면", "2531": "팔괘도 도면", "2532": "천운도 도면", "2534": "포동목곤 도면", "2535": "숙동곤 도면", "2536": "제미곤 도면", "2537": "단철곤 도면", "2538": "개산곤 도면", "2539": "오행곤 도면", "2540": "자오곤 도면", "2541": "혼원곤 도면", "2542": "흑살곤 도면", "2544": "쇄석 장갑 도면", "2545": "정철장갑", "2546": "금강장갑", "2547": "강용장갑", "2548": "단철선장 도면", "2549": "금강선장 도면", "2550": "복마선장 도면", "2551": "착인도 도면", "2552": "중참도 도면", "2553": "파풍도 도면", "2554": "붕산도 도면", "2555": "쇄봉 도면", "2556": "월녀검 도면", "2557": "영사 장갑 도면", "2558": "윤상검 도면", "2559": "축월창 도면", "2560": "염주 도면", "2561": "금강 염주 도면", "2562": "강마 염주 도면", "2563": "보리 장갑 도면", "2564": "보리장 도면", "2565": "자단염주 도면", "2570": "버드나무창 도면", "2571": "청동창 도면", "2572": "무쇠창 도면", "2573": "점강창 도면", "2574": "안령창 도면", "2575": "낙일창 도면", "2576": "단악창 도면", "2577": "창란창 도면", "2579": "한천창 도면", "2580": "파군 장갑 도면", "2581": "한월 장갑 도면", "2582": "손풍검 도면", "2583": "만인중검 도면", "2584": "약영도 도면", "2585": "쇄월중도 도면", "2586": "쇄허창 도면", "2587": "탐랑곤 도면", "2600": "참악 도면", "3401": "가죽 허리띠 도면", "3402": "늑대 허리띠 도면", "3403": "강철 허리띠 도면", "3404": "협객 허리띠 도면", "3405": "사상 허리띠 도면", "3406": "류운 허리띠 도면", "3407": "적연 허리띠 도면", "3408": "청운 허리띠 도면", "3409": "옥형 허리띠 도면", "3411": "가죽 아대 도면", "3412": "홍동 아대 도면", "3413": "정강비환 도면", "3414": "협객 아대 도면", "3415": "유룡 아대 도면", "3416": "호예 아대 도면", "3417": "청명 아대 도면", "3418": "복마 아대 도면", "3419": "자미 아대 도면", "3421": "목면갑 도면", "3422": "피배심 도면", "3423": "호심갑 도면", "3424": "연갑 도면", "3425": "흑철갑 도면", "3426": "유리갑 도면", "3427": "명광갑 도면", "3428": "금사갑 도면", "3429": "오잠보갑 도면", "3431": "철반지 도면", "3432": "황옥계 도면", "3433": "진주 반지 도면", "3434": "흑철 반지 도면", "3435": "양의계 도면", "3436": "벽라계 도면", "3437": "적혈계 도면", "3438": "자금계 도면", "3439": "청운반지 도면", "3441": "호신부 도면", "3442": "옥정추 도면", "3443": "진주추 도면", "3444": "흑철추 도면", "3445": "양의추 도면", "3446": "청명옥 도면", "3447": "무황추 도면", "3448": "칠성부 도면", "3449": "청운추 도면", "3451": "비단 아대 도면", "3452": "운연 허리띠 도면", "3453": "경운보갑 도면", "3454": "길달 허리띠 도면", "3455": "흑묵 허리띠 도면", "3456": "우스 아대 도면", "3457": "월선 아대 도면", "3458": "호여목갑 도면", "3459": "현정연갑 도면", "3460": "소부반지 도면", "3461": "기목각추 도면", "3462": "노군부 도면", "3463": "현신갑 도면", "3464": "천운장갑 도면", "3465": "잔월장투 도면", "3466": "건곤검 도면", "3467": "무상장검 도면", "3468": "흑랑검 도면", "3469": "어린갑 도면", "3470": "쌍룡창 도면", "3471": "대승연갑 도면", "3472": "경려아대 도면", "3473": "장검허리띠 도면", "3474": "개왕갑 도면", "3475": "묵침창 도면", "3478": "염화계 도면", "3479": "연혼등 도면", "3480": "설화적룡갑 도안", "6726": "낭창 도면", "6849": "자양검 도면", "9243": "영호아대 도면", "9274": "월접패 도면"};
const KO_EQUIP_NAMES = {"4000": "송목장갑", "4001": "적동장갑", "4002": "청동장갑", "4003": "흑철장갑", "4004": "정강장갑", "4005": "낭아장갑", "4006": "천균장갑", "4007": "비홍장갑", "4008": "파천장갑", "4009": "수라장갑", "4011": "쇄석 장갑", "4012": "혼허 장갑", "4013": "낭아장갑", "4014": "유잠 장갑", "4015": "천균장갑", "4016": "축용", "4017": "거원벽개", "4018": "귀조", "4019": "파군장갑", "4020": "한월 장갑", "4021": "염화", "4022": "수라장갑", "4023": "파군장갑", "4024": "한월 장갑", "4025": "혈마", "4026": "벽린인조", "4200": "송목검", "4201": "적동단검", "4202": "청동검", "4203": "생철검", "4204": "강철검", "4205": "백단검", "4206": "송문검", "4207": "청상검", "4208": "관석검", "4209": "지수검", "4211": "화동검", "4212": "종영검", "4213": "운간검", "4214": "백단검", "4215": "완화검", "4216": "백녹검", "4217": "벽옥피리", "4218": "송문검", "4219": "영우검", "4220": "손풍검", "4221": "만인중검", "4222": "흑용", "4223": "월란", "4224": "지수검", "4225": "손풍검", "4226": "만인중검", "4227": "춘추", "4228": "어장검", "4400": "송목도", "4401": "적동단도", "4402": "청도대도", "4403": "박도", "4404": "유엽도", "4405": "오강도", "4406": "백련도", "4407": "안령도", "4408": "팔괘도", "4409": "천운도", "4411": "장작도", "4412": "복희도", "4413": "오강도", "4415": "백련도", "4416": "귀투도", "4417": "복시참", "4418": "운문대도", "4419": "포정식칼", "4420": "약영도", "4421": "쇄월중도", "4422": "적혈날", "4423": "설주", "4424": "교룡보도", "4425": "천운도", "4426": "약영도", "4427": "쇄월중도", "4428": "금붕도", "4429": "수춘도", "4430": "복희도", "4431": "설주", "4432": "산신의 도끼", "4433": "길도", "4434": "마타언도", "4600": "송목곤", "4601": "포동목곤", "4602": "숙동곤", "4603": "제미곤", "4604": "빈철곤", "4605": "개산곤", "4606": "반화곤", "4607": "자오곤", "4608": "혼원곤", "4609": "흑살곤", "4611": "죽곤", "4612": "수화곤", "4613": "버들창", "4614": "청동창", "4615": "축월창", "4616": "낙일창", "4617": "단악창", "4618": "개산곤", "4619": "칠성쇄악창", "4620": "반화곤", "4621": "낭아봉", "4622": "진마곤", "4623": "생철창", "4624": "점강창", "4625": "안령창", "4626": "창난창", "4627": "쇄허창", "4628": "한천", "4629": "용두장", "4630": "탐랑곤", "4631": "쌍용창", "4632": "묵침", "4633": "요화장창", "4634": "수룡곤", "4635": "흑살곤", "4636": "쇄허창", "4637": "탐랑곤", "4638": "호익류금당", "4800": "삼베 허리띠", "4801": "과피 허리띠", "4802": "낭피 허리띠", "4803": "낭철 허리띠", "4804": "협객허리띠", "4805": "사상허리띠", "4806": "류운 허리띠", "4807": "적연 허리띠", "4808": "청운 허리띠", "4809": "옥형 허리띠", "4811": "길달허리띠", "4812": "흑묵허리띠", "4813": "오류도구", "4815": "취옥허리띠", "4816": "자객허리띠", "4817": "망우허리띠", "4818": "명사허리띠", "4819": "야마허리띠", "4820": "구고 허리띠", "4821": "옥형 허리띠", "4822": "길달허리띠", "4823": "절음 허리띠", "4824": "월접 허리띠", "5000": "삼베아대", "5001": "가죽아대", "5002": "홍동아대", "5003": "정강아대", "5004": "경영아대", "5005": "유용아대", "5006": "홍아아대", "5007": "청명아대", "5008": "복마아대", "5009": "자미아대", "5011": "낭피아대", "5012": "자객아대", "5013": "혈복아대", "5014": "장봉아대", "5015": "우스아대", "5016": "월선아대", "5017": "소영아대", "5018": "자미아대", "5019": "우스아대", "5020": "무궁", "5021": "영호아대", "5022": "유영구소", "5200": "면갑", "5201": "목화갑", "5202": "가죽조끼", "5203": "호심갑", "5204": "연갑", "5205": "흑철갑", "5206": "유리갑", "5207": "명광갑", "5208": "금사갑", "5209": "오잠보갑", "5211": "독경연갑", "5212": "금강갑", "5213": "호여목갑", "5214": "현정연갑", "5215": "대승연갑", "5216": "어린갑", "5217": "도목갑", "5218": "금사갑옷", "5219": "오잠보갑", "5220": "호여목갑", "5221": "금선의", "5222": "부독 유의", "5223": "천마쇄갑", "5400": "동반지", "5401": "철반지", "5402": "황옥반지", "5403": "진주반지", "5404": "흑철반지", "5405": "양의반지", "5406": "벽라반지", "5407": "적혈반지", "5408": "자금반지", "5409": "청운반지", "5411": "청동반지", "5412": "난전옥반지", "5413": "뇌음반지", "5414": "비운반지", "5415": "무압반지", "5416": "녹화반지", "5417": "칠색반지", "5418": "유옥반지", "5419": "용호반지", "5420": "소부반지", "5421": "영소반지", "5422": "성화반지", "5423": "청운반지", "5424": "소부반지", "5425": "청형보계", "5426": "운개견일", "5427": "무한", "5600": "평안추", "5601": "호신부", "5602": "옥정추", "5603": "진주추", "5604": "흑철추", "5605": "양의추", "5606": "청명옥", "5607": "무황추", "5608": "칠성부", "5609": "청운추", "5611": "화동추", "5612": "기린추", "5613": "벽옥피리", "5614": "신포령", "5615": "고골추", "5616": "기목각추", "5617": "배꽃옥", "5618": "대내요패", "5619": "참영추", "5620": "평안결", "5621": "공영추", "5622": "남병종", "5623": "제청", "5624": "옻칠 무늬 조롱박", "5625": "현무옥패", "5626": "청운추", "5627": "기목각추", "5628": "고목패", "5629": "우의 향낭", "5630": "옻칠 무늬 조롱박", "5631": "구계추", "5632": "마노 사형팔찌", "5704": "경여아대", "5705": "장검허리띠", "5706": "개왕갑", "5707": "검", "5708": "검", "5709": "검", "5710": "여후", "5711": "대하용작", "5712": "세묵진봉", "5713": "아구", "5714": "여후", "5715": "대하용작", "5716": "세묵진봉", "5717": "아구", "5732": "태항", "5736": "자부보갑", "5737": "북악 허리띠", "5738": "벽하보계", "5755": "만용허리띠", "5756": "한광단옥", "5758": "염화결", "5759": "연혼등", "5760": "설화적룡갑", "5761": "설화적룡갑", "5800": "철목장갑", "5801": "미지 장비", "5802": "금강내갑", "5803": "염주", "5804": "목탁추", "5805": "계봉", "5806": "주철선장", "5807": "금강선장", "5808": "복마선장", "5809": "보리장", "5814": "정철장갑", "5815": "금강장갑", "5816": "강용장갑", "5817": "금강염주", "5818": "강마염주", "5820": "자단염주", "5821": "보제장각", "5822": "랑가염주", "5823": "보리장", "5824": "보제장각", "5825": "자단염주", "5854": "유운호수", "5855": "영사장갑", "5856": "윤상검", "5857": "난옥허리띠", "5858": "현무내갑", "5859": "백용갑", "5860": "단강", "5861": "선임", "5862": "노군부", "5863": "현신갑", "5864": "신소", "5865": "건곤", "5866": "신소", "5867": "건곤", "5901": "착날도", "5902": "파풍도", "5903": "중침도", "5904": "붕산도", "5905": "쇄봉경날", "5910": "격날아대", "5911": "쇄날아대", "5912": "은봉아대", "5913": "파악중날", "5916": "무명", "5917": "무명", "5918": "무명", "5919": "무명", "5920": "잔상도", "5950": "월녀검", "5951": "의천검", "5952": "금수허리띠", "5953": "창연추", "5958": "적금아대", "5959": "운연허리띠", "5960": "경운보갑", "5961": "사상허리띠", "5962": "상월장갑", "5963": "상화장검", "5965": "청휘한영경", "5966": "천운장갑", "5968": "잔월장투", "5969": "무상장검", "5970": "잔월장투", "5971": "무상장검", "5972": "의천검", "6905": "낭수추", "6906": "소영창", "6907": "항명반지", "6908": "창아", "6909": "부중내갑", "6910": "후동내갑", "6911": "정철내갑", "6912": "오목내갑", "6913": "40급 창", "6914": "신목보갑", "6915": "천랑북가", "6916": "천랑북가", "6917": "구소음", "7264": "천예지호", "7265": "벽월패", "7266": "역골", "7267": "여천동수", "7283": "자양검", "7284": "남병종", "7300": "협객내갑", "7301": "협객허리띠", "7302": "협객아대", "7303": "협객반지", "7304": "협객추", "7950": "경기·장갑", "7951": "경기·보도", "7952": "경기·보검", "7953": "경기·장곤", "7954": "경기·장창", "7955": "경기·신소", "7956": "경기·협검", "7957": "경기·거검", "7958": "경기·사검", "7959": "경기·염주", "7960": "경기·아대", "7961": "경기·허리띠", "7962": "경기·흉갑", "7963": "경기·반지", "7964": "경기·장식품", "7965": "경기·유검"};
// 미확정 특수재료는 모든 제작/망정/장비 찾기 입력에서 제외한다.
// 원본 클라이언트 데이터의 존재와 별개로 계산 엔진에 전달하지 않는다.
delete EQUIP_DATA.special?.['8825'];
delete EQUIP_DATA.special?.['8826'];
const KO_SPECIAL_NAMES = {"0": "특수재료 없음", "2000": "청금석", "2001": "흑옥정", "2002": "칠성암", "2003": "풍온주", "2004": "월광석", "2005": "혈정", "2006": "얼음잠사", "2020": "운철", "2021": "용골", "2022": "한사옥죽", "2023": "자옥수", "2024": "혈보제", "2025": "선천석", "2026": "용린", "6728": "한목심", "6803": "해백옥", "6836": "송화석", "6869": "천년한철", "6870": "비옥주", "6884": "불각", "8825": "적석수", "8826": "석순심"};
// v2.64 촉련석 이름 보강
Object.assign(EQUIP_DATA.itemNames||(EQUIP_DATA.itemNames={}),{
  "3027":"백련석","3028":"녹련석","3029":"남련석","3030":"자련석"
});

const KO_PROP_NAMES = {"atk": "공격", "def": "방어", "hit": "명중", "hp": "기혈", "speed": "속도", "dodge": "회피", "parry": "막기", "neijin": "내경", "gq_base": "강기", "atk_add": "공격", "hit_add": "명중", "def_add": "방어", "hp_add": "기혈", "speed_add": "속도", "dodge_add": "회피", "parry_add": "막기", "def_ign": "관통", "unarmed_add": "권법", "sword_add": "검법", "blade_add": "도법", "stick_add": "창곤", "hp_back": "기혈 회복", "mp_back": "집기", "mp_f": "진원", "dmg_off": "피해면역", "dmg_ref": "피해반사", "blood": "흡혈", "renxing": "인성", "po_parry": "막기파기", "po_dodge": "회피파기", "atk_extend": "공격범위", "xx_prob": "치명타 확률", "xx_crit": "치명타 피해", "gangqi": "강기", "neij": "내경", "str": "팔힘", "con": "근골", "dex": "신법", "int": "내식"};
function koEquipName(id,fallback=''){return KO_EQUIP_NAMES[String(id)] || (String(id)>='5707'&&String(id)<='5717'?KO_EQUIP_NAMES[String(id)]:'장비 #'+id);}
function koPropName(k){return KO_PROP_NAMES[k]||k;}
const COLOR_NAMES = (typeof EQUIP_DATA !== 'undefined' && EQUIP_DATA.colorNames) || {
    1: '흰색', 2: '녹색', 3: '파란색', 4: '자색', 5: '주황색', 6: '붉은색',
};
const PROP_NAMES = (typeof EQUIP_DATA !== 'undefined' && EQUIP_DATA.propNames) || {};
const TYPE_NAMES = (typeof EQUIP_DATA !== 'undefined' && EQUIP_DATA.typeNames) || {};

let makeRndSnapshot = null;
let saveLoaded = false;
let logLines = [];
let saveMeta = null;
let saveEquips = [];
let saveEquipsSnapshot = [];
let equipRuntime = {};
let equipRuntimeSnapshot = {};
let currentTab = 'make';
let craftedSeq = 900000000;
let makeAdvanceNotice = null;

const PREVIEW_MAX = 5000;
const XILIAN_MAX = 1000;
const LOG_PAGE_SIZE = 40;
const PATH_PAGE_SIZE = 12;
const CRAFTED_MJ_SEED_PAPER_MULTIPLIER = 198;
const DUMMY_EQUIP_IDS = new Set([4010, 4210, 4410, 4610, 4810, 5010, 5210, 5410, 5610]);
const DUMMY_PAPER_IDS = new Set([2513, 2523, 2533, 2543, 3410, 3420, 3430, 3440, 3450]);
function isDummyEquipId(id){return DUMMY_EQUIP_IDS.has(Number(id));}
function isDummyPaperId(id){return DUMMY_PAPER_IDS.has(Number(id));}

const SPECIAL_MATERIAL_PART_OVERRIDES = Object.freeze({
    6884: Object.freeze([7]),
});
const JIANWANG_SWORD_IDS = new Set([5707, 5708, 5709, 5710, 5711, 5712, 5713, 5714, 5715, 5716, 5717]);
const JIANWANG_LEVEL_100_IDS = new Set([5714, 5715, 5716, 5717]);
const JIANWANG_LEVEL_90_IDS = new Set([5710, 5711, 5712, 5713]);
const JIANWANG_GROW_TARGETS = Object.freeze({
    5707: Object.freeze([5708]),
    5708: Object.freeze([5709]),
    5709: Object.freeze([5710, 5711, 5712, 5713]),
});
const JIANWANG_LEVEL_100_TARGETS = Object.freeze({ 5710: 5714, 5711: 5715, 5712: 5716, 5713: 5717 });
const JIANWANG_EXT_PROP_ORDER = Object.freeze([
    'atk_add', 'hit_add', 'def_add', 'hp_add', 'speed_add', 'dodge_add', 'parry_add', 'def_ign',
    'unarmed_add', 'sword_add', 'blade_add', 'stick_add', 'hp_back', 'mp_back', 'mp_f', 'dmg_off',
    'dmg_ref', 'blood', 'renxing', 'po_parry', 'po_dodge', 'atk_extend', 'xx_prob', 'xx_crit',
]);
const JIANWANG_BASE_PROP_ORDER = Object.freeze(['atk', 'def', 'hit', 'hp', 'speed', 'dodge', 'parry', 'neijin', 'gq_base']);
const JIANWANG_COLOR_ROLL_WEIGHTS = Object.freeze([74, 20, 5, 1]);
const JIANWANG_REFORGE_COSTS = Object.freeze([
    Object.freeze([2, 3]), Object.freeze([3, 4]), Object.freeze([4, 4]),
    Object.freeze([6, 5]), Object.freeze([6, 6]),
]);
const JIANWANG_REFORGE_LIMIT = 10;
const JIANWANG_BLANK_ID = 5707;
const JIANWANG_REDSEED_DRAW_MAX = 99999999;
const JIANWANG_REDSEED_MJ_MULTIPLIER = 123;
const JIANWANG_REDSEED_CZ_MULTIPLIER = 321;
const JIANWANG_SHATTER_ROUTE_IDS = Object.freeze({
    5710: 5710, 5711: 5711, 5712: 5712, 5713: 5713,
    5714: 5710, 5715: 5711, 5716: 5712, 5717: 5713,
});
const JIANWANG_SHATTER_90 = 'shatter:90';
const JIANWANG_SHATTER_100 = 'shatter:100';

let tablePager = {
    mode: null,
    page: 1,
    makeItems: [],
    specialAttachItems: [],
    xilianEntries: [],
    strongItems: [],
    jianwangItems: [],
    jianwangKind: '',
    jianwangCyclePages: [],
    strongMinSet: null,
    strongBestSet: null,
};
let jianwangReforgeCounts = {};
let jianwangReforgeCountsSnapshot = {};
let jianwangRedSeed = null;
let jianwangRedSeedSnapshot = null;
let jianwangVirtualFirstSword = null;
let jianwangRuleDetection = Object.freeze({
    rule: 'patched',
    confidence: 'fallback',
    reason: '실물 배치 S 표본이 부족하여 기존 규칙을 유지합니다.',
});
let logPage = 1;
let pathPages = { min: 1, max: 1 };

function propLabel(key) {
    return PROP_NAMES[key] || key;
}

function formatPropValue(prop, v) {
    if (typeof v !== 'number') return String(v);
    const asPct = v < 1 || prop === 'atk_extend';
    if (!asPct) return String(v);
    // 장비 % 옵션은 합산 결과를 정수로 잘라내지 않고 0.1% 단위까지 보존한다.
    // 예: 0.101 -> 10.1%, 0.10 -> 10%.
    const pct10 = Math.floor(v * 1000 + 0.001) / 10;
    return `${Number(pct10.toFixed(1))}%`;
}

function formatProps(list) {
    if (!list || !list.length) return '—';
    return list.map(p => {
        const shown = formatPropValue(p.prop, p.value);
        return `<span class="prop-line">${propLabel(p.prop)}+${shown}</span>`;
    }).join('');
}

function formatBase(base) {
    if (!base || !Object.keys(base).length) return '—';
    const order = ['atk', 'def', 'hit', 'hp', 'speed', 'dodge', 'parry'];
    const parts = [];
    for (const k of order) {
        if (base[k] != null) parts.push(`${propLabel(k)}${base[k]}`);
    }
    for (const [k, v] of Object.entries(base)) {
        if (!order.includes(k)) parts.push(`${propLabel(k)}${v}`);
    }
    return parts.join(' / ');
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
}

function getPreviewPageSize() {
    return Number(document.getElementById('previewPageSize')?.value) || 20;
}

function updatePreviewPager(total) {
    const bar = document.getElementById('previewPager');
    const info = document.getElementById('previewPagerInfo');
    if (!bar || !info) return;
    const pagerSize = document.getElementById('previewPageSizeWrap');
    if (pagerSize) pagerSize.hidden = false;
    const pageSize = getPreviewPageSize();
    const pages = Math.max(1, Math.ceil(total / pageSize) || 1);
    if (tablePager.page > pages) tablePager.page = pages;
    if (tablePager.page < 1) tablePager.page = 1;
    bar.hidden = total <= 0;
    info.textContent = total
        ? `제 ${tablePager.page}/${pages} 페이지 · 총 ${total}건`
        : '—';
    const prev = document.getElementById('btnPreviewPrev');
    const next = document.getElementById('btnPreviewNext');
    if (prev) prev.disabled = tablePager.page <= 1;
    if (next) next.disabled = tablePager.page >= pages;
}

function updateJianwangCyclePager(totalPages, swordIndex) {
    const bar = document.getElementById('previewPager');
    const info = document.getElementById('previewPagerInfo');
    if (!bar || !info) return;
    const pages = Math.max(1, Number(totalPages) || 1);
    if (tablePager.page > pages) tablePager.page = pages;
    if (tablePager.page < 1) tablePager.page = 1;
    bar.hidden = totalPages <= 0;
    const pagerSize = document.getElementById('previewPageSizeWrap');
    if (pagerSize) pagerSize.hidden = true;
    info.textContent = totalPages
        ? `제 ${tablePager.page}/${pages} 페이지 · 제 ${swordIndex || tablePager.page}검`
        : '—';
    const prev = document.getElementById('btnPreviewPrev');
    const next = document.getElementById('btnPreviewNext');
    if (prev) prev.disabled = tablePager.page <= 1;
    if (next) next.disabled = tablePager.page >= pages;
}

function hidePreviewPager() {
    const bar = document.getElementById('previewPager');
    if (bar) bar.hidden = true;
    tablePager.mode = null;
    tablePager.page = 1;
}

function renderCurrentPreviewPage() {
    if (tablePager.mode === 'make') renderMakePage();
    else if (tablePager.mode === 'specialAttach') renderSpecialAttachPage();
    else if (tablePager.mode === 'xilian') renderXilianPage();
    else if (tablePager.mode === 'strong') renderStrongPage();
    else if (tablePager.mode === 'jianwang') renderJianwangPage();
}

function updateLogPager() {
    const bar = document.getElementById('logPager');
    const info = document.getElementById('logPagerInfo');
    if (!bar || !info) return;
    const total = logLines.length;
    const pages = Math.max(1, Math.ceil(total / LOG_PAGE_SIZE) || 1);
    if (logPage > pages) logPage = pages;
    if (logPage < 1) logPage = 1;
    bar.hidden = total <= LOG_PAGE_SIZE;
    info.textContent = total
        ? `제 ${logPage}/${pages} 페이지 · 총 ${total}건`
        : '—';
    const prev = document.getElementById('btnLogPrev');
    const next = document.getElementById('btnLogNext');
    if (prev) prev.disabled = logPage <= 1;
    if (next) next.disabled = logPage >= pages;
}

function renderLogPage() {
    const el = document.getElementById('makeLog');
    if (!el) return;
    if (!logLines.length) {
        el.textContent = '';
        updateLogPager();
        return;
    }
    const start = (logPage - 1) * LOG_PAGE_SIZE;
    el.textContent = logLines.slice(start, start + LOG_PAGE_SIZE).join('\n');
    updateLogPager();
}

function appendLog(line) {
    logLines.push(line);
    if (logLines.length > 20000) logLines.splice(0, logLines.length - 20000);
    logPage = Math.max(1, Math.ceil(logLines.length / LOG_PAGE_SIZE));
    renderLogPage();
}

function normalizeExts(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) {
        return raw.filter(Boolean).map(e => ({
            prop: e.Key || e.prop || e.key,
            value: e.Value != null ? e.Value : e.value,
            S: e.S != null ? e.S : (e.s || 0),
            propCheck: e.PropCheck || e.propCheck || '',
        })).filter(e => e.prop);
    }
    return [];
}

function normalizeJianwangExts(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) {
        return raw.filter(Boolean).map(e => ({
            prop: e.Key || e.prop || e.key,
            value: e.Value != null ? e.Value : e.value,
            S: e.S != null ? e.S : (e.s || 0),
            propCheck: e.PropCheck || e.propCheck || '',
        })).filter(e => e.prop);
    }
    return [];
}

function parseXilianMarks(raw) {
    const data = raw?.ExtsXilianData;
    if (!data || typeof data !== 'object') return [];
    return Object.keys(data)
        .filter(k => data[k])
        .map(Number)
        .filter(n => n >= 1 && n <= 3)
        .sort((a, b) => a - b);
}

function toEquipInstance(raw, source, equipped) {
    const id = raw.ID || raw.id;
    const cfg = EQUIP_DATA.equipment[String(id)] || {};
    const marks = parseXilianMarks(raw);
    return {
        id,
        only_id: raw.OnlyID || raw.only_id || 0,
        name: koEquipName(id, cfg.name || String(id)),
        need_lv: cfg.lv || 0,
        typ: cfg.type || 0,
        color: raw.Color != null ? raw.Color : (raw.color || 1),
        level: raw.Level != null ? raw.Level : (raw.level || 0),
        lv_prop: raw.LvProp != null ? raw.LvProp : (raw.lv_prop || 0),
        S: raw.S != null ? raw.S : (raw.s || 0),
        MJSeed: raw.MJSeed != null ? raw.MJSeed : (raw.mj_seed || 0),
        CZSeed: raw.CZSeed != null ? raw.CZSeed : (raw.cz_seed || 0),
        XLLevel: raw.XLLevel != null ? raw.XLLevel : (raw.xl_level || 0),
        XLNumber: raw.XLNumber != null ? raw.XLNumber : (raw.xl_number || 0),
        exp: raw.Exp != null ? raw.Exp : (raw.exp || 0),
        base: {
            atk: raw.Atk != null ? raw.Atk : (raw.atk || 0),
            def: raw.Def != null ? raw.Def : (raw.def || 0),
            hit: raw.Hit != null ? raw.Hit : (raw.hit || 0),
            hp: raw.Hp != null ? raw.Hp : (raw.hp || 0),
            speed: raw.Speed != null ? raw.Speed : (raw.speed || 0),
            dodge: raw.Dodge != null ? raw.Dodge : (raw.dodge || 0),
            parry: raw.Parry != null ? raw.Parry : (raw.parry || 0),
            neijin: raw.Neijin != null ? raw.Neijin : (raw.neijin || 0),
            gq_base: raw.Gangqi != null ? raw.Gangqi : (raw.gq_base || 0),
        },
        exts: JIANWANG_SWORD_IDS.has(Number(id))
            ? normalizeJianwangExts(raw.EnExts || raw.exts)
            : normalizeExts(raw.EnExts || raw.exts),
        specials: normalizeExts(raw.EnSpecials || raw.specials),
        _make_region: normalizeExts(raw.EnMans || raw.enMans || raw.mans),
        xilian_marks: marks,
        xilian_accepted: marks.length,
        _source: source,
        _equipped: !!equipped,
        _crafted: false,
        _mark: '',
    };
}

function canXilian(e) {
    if (isDummyEquipId(e?.id)) return false;
    return e.need_lv > 90 && e.color > 1 && e.color < 5 && e.exts.length > 0;
}

function canStrong(e) {
    if (isDummyEquipId(e?.id)) return false;
    return e.typ >= 1 && e.typ <= 4 && e.level < 15;
}

function canShengLian(e) {
    if (!e || isDummyEquipId(e.id) || e.need_lv !== 90 || e.color >= 5) return false;
    const cfg = EQUIP_DATA.equipment[String(e.id)] || {};
    const nextId = cfg.equ_next || 0;
    return nextId > 0 && !!EQUIP_DATA.equipment[String(nextId)];
}

function nextCraftedOnlyId() {
    craftedSeq += 1;
    return craftedSeq;
}

function getSourceFilter(which) {
    const id = which === 'strong'
        ? 'strongSourceFilter'
        : (which === 'shenglian' ? 'shenglianSourceFilter' : (which === 'special' ? 'specialSourceFilter' : 'xilianSourceFilter'));
    return document.getElementById(id)?.value || 'all';
}

function getTextFilter(which) {
    const id = which === 'strong'
        ? 'strongTextFilter'
        : (which === 'shenglian' ? 'shenglianTextFilter' : (which === 'special' ? 'specialTextFilter' : 'xilianTextFilter'));
    return (document.getElementById(id)?.value || '').trim().toLowerCase();
}

function passEquipListFilter(e, which) {
    const source = getSourceFilter(which);
    if (source === 'equipped' && !e._equipped) return false;
    if (source === 'crafted' && !e._crafted) return false;

    const q = getTextFilter(which);
    if (!q) return true;
    const hay = [
        e.name,
        e._mark,
        e._source,
        String(e.only_id || ''),
        COLOR_NAMES[e.color] || e.color,
        TYPE_NAMES[e.typ] || e.typ,
        `${e.need_lv}레벨`,
        e._crafted ? '제작 장비' : '',
        e._equipped ? '착용 중' : '미착용',
    ].join(' ').toLowerCase();
    return hay.includes(q);
}

function getDefaultMakeMark() {
    return (document.getElementById('makeDefaultMark')?.value || '').trim();
}

function craftedMJSeedFromMakeResult(result, paperId) {
    const czSeed = result?.CZSeed != null ? result.CZSeed : result?.cz_seed;
    if (!Number.isSafeInteger(paperId) || paperId <= 0) {
        throw new TypeError(`제작 도면 ID는 양의 정수여야 합니다，현재 값 ${String(paperId)}`);
    }
    const offset = paperId * CRAFTED_MJ_SEED_PAPER_MULTIPLIER;
    if (!Number.isSafeInteger(czSeed) || czSeed <= offset) {
        throw new TypeError(`제작 결과 CZSeed는 도면 오프셋보다 커야 합니다 ${offset} 인 안전한 정수，현재 값 ${String(czSeed)}`);
    }
    return czSeed - offset;
}

function addCraftedFromMakeResult(r, mark, paperId) {
    if (!r || r.error || !r.equip_id) return null;
    const cfg = EQUIP_DATA.equipment[String(r.equip_id)] || {};
    const onlyId = nextCraftedOnlyId();
    const markText = (mark != null ? String(mark) : getDefaultMakeMark()).trim();
    const czSeed = r.CZSeed != null ? r.CZSeed : r.cz_seed;
    const eq = {
        id: r.equip_id,
        only_id: onlyId,
        name: r.name || cfg.name || String(r.equip_id),
        need_lv: cfg.lv || 0,
        typ: cfg.type || 0,
        color: r.color || 1,
        level: 0,
        lv_prop: 0,
        S: r.S != null ? r.S : (r.s || 0),
        MJSeed: craftedMJSeedFromMakeResult(r, paperId),
        CZSeed: czSeed,
        XLLevel: 0,
        XLNumber: 0,
        exts: (r.exts || []).map(p => ({ prop: p.prop, value: p.value })),
        specials: (r.special || []).map(p => ({ prop: p.prop, value: p.value })),
        xilian_marks: [],
        xilian_accepted: 0,
        _source: '제작 장비',
        _equipped: false,
        _crafted: true,
        _mark: markText,
        _make_base: r.base || {},
        _make_region: r.region || [],
        _make_special: r.special || [],
        _make_index: r.index || 0,
    };
    saveEquips.push(eq);
    const k = runtimeKey(eq);
    const full = { ...eq, ...toWasmEquip(eq), xilian_marks: [] };
    equipRuntime[k] = JSON.parse(JSON.stringify(full));
    updateCraftedBagHint();
    renderCraftedBagList();
    return eq;
}

function setCraftedMark(onlyId, mark) {
    const text = String(mark || '').trim().slice(0, 40);
    const eq = saveEquips.find(e => e.only_id === onlyId);
    if (eq) {
        eq._mark = text;
        const k = runtimeKey(eq);
        if (equipRuntime[k]) equipRuntime[k]._mark = text;
    }
    fillEquipSelects();
    renderCraftedBagList();
}

function removeCraftedEquip(onlyId) {
    const idx = saveEquips.findIndex(e => e.only_id === onlyId && e._crafted);
    if (idx < 0) return;
    const eq = saveEquips[idx];
    const k = runtimeKey(eq);
    saveEquips.splice(idx, 1);
    delete equipRuntime[k];
    updateCraftedBagHint();
    renderCraftedBagList();
    fillEquipSelects();
}

function renderCraftedBagList() {
    const box = document.getElementById('craftedBagList');
    if (!box) return;
    const list = saveEquips.filter(e => e._crafted);
    if (!list.length) {
        box.classList.add('empty');
        box.textContent = '제작 장비가 없습니다.';
        return;
    }
    box.classList.remove('empty');
    box.innerHTML = list.map(e => {
        const color = COLOR_NAMES[e.color] || e.color;
        const typ = TYPE_NAMES[e.typ] || e.typ;
        const mark = e._mark || '';
        return `<div class="crafted-bag-row" data-only-id="${e.only_id}">
            <div class="bag-meta">${escapeHtml(e.name)} · ${e.need_lv}레벨 · ${escapeHtml(String(color))} · ${escapeHtml(String(typ))} · #${e.only_id}</div>
            <input type="text" class="crafted-mark-input" maxlength="40" value="${escapeHtml(mark)}" placeholder="표시 입력">
            <div class="bag-actions">
                <button type="button" class="btn btn-reset btn-row-action" data-act="remove">삭제</button>
            </div>
        </div>`;
    }).join('');
}

function calcShengLianCost(eq) {
    const cfg = EQUIP_DATA.equipment[String(eq.id)] || {};
    const nextCfg = EQUIP_DATA.equipment[String(cfg.equ_next)] || {};
    const isArmor = eq.typ >= 5 && eq.typ <= 7;
    const matId = isArmor ? 3036 : 3026;
    const matName = isArmor ? '청선익' : '곤오석';
    const price = nextCfg.price > 0 ? nextCfg.price : (cfg.price || 10000);
    const silver = Math.floor(price * 6);
    return [
        { id: 8801, name: '연금니', n: 10 },
        { id: matId, name: matName, n: 120 },
        { id: 3001, name: '은전', n: silver },
    ];
}

function applyShengLian(key) {
    const idx = saveEquips.findIndex(e => runtimeKey(e) === key);
    if (idx < 0) return { error: '장비를 찾지 못했습니다.' };
    const cur = saveEquips[idx];
    if (!canShengLian(cur)) return { error: '이 장비는 승련할 수 없습니다. (90레벨이며 다음 단계가 있어야 함)' };
    const cfg = EQUIP_DATA.equipment[String(cur.id)] || {};
    const nextId = cfg.equ_next;
    const nextCfg = EQUIP_DATA.equipment[String(nextId)];
    if (!nextCfg) return { error: `누락다음 단계 장비 ${nextId}` };

    if (!cur.only_id) cur.only_id = nextCraftedOnlyId();
    const stableKey = runtimeKey(cur);
    const rt = getRuntimeEquip(stableKey) || getRuntimeEquip(key);

    const oldName = cur.name;
    const oldLv = cur.need_lv;
    cur.id = nextId;
    cur.name = nextCfg.name || String(nextId);
    cur.need_lv = nextCfg.lv || 100;
    cur.typ = nextCfg.type || cur.typ;

    if (rt) {
        rt.id = cur.id;
        rt.name = cur.name;
        rt.need_lv = cur.need_lv;
        rt.typ = cur.typ;
        rt.only_id = cur.only_id;
        const newKey = runtimeKey(cur);
        if (key !== newKey) delete equipRuntime[key];
        if (stableKey !== newKey) delete equipRuntime[stableKey];
        equipRuntime[newKey] = { ...rt, ...toWasmEquip(rt), xilian_marks: [...(rt.xilian_marks || [])] };
    }
    return {
        ok: true,
        key: runtimeKey(cur),
        from: `${oldName}(${oldLv})`,
        to: `${cur.name}(${cur.need_lv})`,
        equip: cur,
    };
}

function updateCraftedBagHint() {
    const el = document.getElementById('craftedBagHint');
    if (!el) return;
    const n = saveEquips.filter(e => e._crafted).length;
    const marked = saveEquips.filter(e => e._crafted && e._mark).length;
    const canSl = saveEquips.filter(e => e._crafted && canShengLian(e)).length;
    const canXl = saveEquips.filter(e => e._crafted && canXilian(e)).length;
    const canSt = saveEquips.filter(e => e._crafted && canStrong(e)).length;
    el.textContent = n
        ? `제작 장비 가상가방：제작 ${n}개 (표시 ${marked}개)· 승련 가능 ${canSl} · 정련 가능 ${canXl} · 촉련 가능 ${canSt}`
        : '제작을 진행하거나 예측표에서 여기까지 진행을 선택하면 가상가방에 추가됩니다. 표시를 입력해 구분할 수 있습니다.';
}

function toWasmEquip(eq) {
    const marks = eq.xilian_marks || [];
    return {
        id: eq.id,
        only_id: eq.only_id,
        name: eq.name,
        color: eq.color,
        level: eq.level,
        lv_prop: eq.lv_prop,
        S: eq.S,
        CZSeed: eq.CZSeed,
        MJSeed: eq.MJSeed,
        XLLevel: eq.XLLevel,
        XLNumber: eq.XLNumber,
        exp: eq.exp || 0,
        base: eq.base || {},
        exts: eq.exts,
        xilian_accepted: marks.length || eq.xilian_accepted || 0,
        xilian_marks: marks,
        need_lv: eq.need_lv || 0,
        typ: eq.typ || 0,
    };
}


function xilianCostMult(marksCount) {
    return [1, 2, 4, 8][Math.min(3, Math.max(0, marksCount))] || 8;
}

function formatSilver(wen) {
    const liang = Math.floor(wen / 1000);
    const rest = wen % 1000;
    let s = '';
    if (liang > 0) s += `${liang}两`;
    if (rest > 0 || !s) s += `${rest}文`;
    return s;
}

function calcXilianCost(eq) {
    const marks = (eq.xilian_marks || []).length;
    const mult = xilianCostMult(marks);
    const cfg = EQUIP_DATA.equipment[String(eq.id)] || {};
    const isArmor = eq.typ >= 5 && eq.typ <= 7;
    const matId = isArmor ? 3036 : 3026;
    const matName = isArmor ? '청선익' : '곤오석';
    const price = cfg.price > 0 ? cfg.price : 10000;
    const silver = Math.floor(price * 1.5);
    return {
        mult,
        mats: [
            { id: matId, name: matName, n: 5 * mult },
            { id: 8801, name: '연금니', n: mult },
            { id: 3001, name: '은전', n: silver },
        ],
    };
}

function formatCostList(mats) {
    return mats.map(m => {
        if (m.id === 3001) return `${m.name}${formatSilver(m.n)}`;
        return `${m.name}×${m.n}`;
    }).join(' · ');
}

function xlMainBonus(xlLevel, kind) {
    const tiers = kind === 'gq_base'
        ? [[0, 10, 1], [10, 20, 1.5], [20, 30, 2], [30, 40, 2.5], [40, 50, 3],
           [50, 60, 2.5], [60, 70, 2], [70, 80, 1.5], [80, 200, 1]]
        : [[0, 10, 1], [10, 20, 2], [20, 30, 3], [30, 40, 4], [40, 50, 5],
           [50, 60, 4], [60, 70, 3], [70, 80, 2], [80, 300, 1]];
    if (xlLevel <= 0) return 0;
    let sum = 0;
    for (const [lo, hi, rate] of tiers) {
        if (xlLevel >= hi) sum += (hi - lo) * rate;
        else {
            sum += (xlLevel - lo) * rate;
            break;
        }
    }
    return Math.floor(sum);
}

function mainPropDisplay(eq, xlLevel) {
    const cfg = EQUIP_DATA.equipment[String(eq.id)] || {};
    const base = cfg.base || {};
    const out = [];
    if (base.gq_base > 0) {
        const bonus = xlMainBonus(xlLevel, 'gq_base');
        const v = Math.min(200, Math.floor(base.gq_base + bonus));
        out.push({ key: 'gq_base', label: '강기', base: base.gq_base, value: v, bonus });
    }
    if (base.neijin > 0) {
        const bonus = xlMainBonus(xlLevel, 'neijin');
        const v = Math.min(300, Math.floor(base.neijin + bonus));
        out.push({ key: 'neijin', label: '내기', base: base.neijin, value: v, bonus });
    }
    return out;
}

let xilianAcceptFlags = [];
let xilianPlanEquipKey = null;
let xilianPlanItems = [];

let strongPlanCache = null;

const STONE_NAMES = { 3027: '백련석', 3028: '녹련석', 3029: '남련석', 3030: '자련석' };
const STONE_WEIGHT = { 3027: 1, 3028: 1e4, 3029: 1e8, 3030: 1e12 };

function resetXilianSession() {
    xilianAcceptFlags = [];
    xilianPlanEquipKey = null;
    xilianPlanItems = [];
    const box = document.getElementById('xilianPlanSummary');
    if (box) {
        box.classList.add('empty');
        box.innerHTML = '예측 후 보존할 결과를 체크하면 총 소모량과 최종 옵션을 확인할 수 있습니다.';
    }
    const bar = document.getElementById('xilianFilterBar');
    if (bar) bar.hidden = true;
}

function qianghuaEqTier(needLv) {
    return Math.min(11, Math.max(1, Math.floor((needLv || 90) / 10) + 1));
}

function strongAttemptCost(needLv, fromLevel) {
    const target = fromLevel + 1;
    const qh = EQUIP_DATA.qianghua?.[String(target)];
    if (!qh) return null;
    const tier = qianghuaEqTier(needLv);
    const row = qh.costs?.[tier] || qh.costs?.[String(tier)];
    if (!row) return null;
    return { mat: row.mat, num: row.num, silver: row.silver, qhcd: qh.qhcd };
}

function costScore(bag) {
    let s = (bag.silver || 0);
    for (const [id, n] of Object.entries(bag.stones || {})) {
        s += (STONE_WEIGHT[id] || 1) * n;
    }
    return s;
}

function formatStoneBag(bag) {
    const parts = [];
    for (const id of [3027, 3028, 3029, 3030]) {
        const n = bag.stones?.[id] || 0;
        if (n) parts.push(`${STONE_NAMES[id]}×${n}`);
    }
    if (bag.silver) parts.push(`은전${formatSilver(bag.silver)}`);
    return parts.join(' · ') || '—';
}

function planStrongPath(grades, startLevel, targetLevel, minGrade, needLv) {
    const need = targetLevel - startLevel;
    if (need <= 0) return { minCost: { ok: false, reason: '이미 목표 단계에 도달했습니다.' }, maxValue: { ok: false, reason: '이미 목표 단계에 도달했습니다.' } };
    const n = grades.length;

    const better = (a, b, mode) => {
        if (!a) return true;
        if (mode === 'maxValue') {
            if (b.value !== a.value) return b.value > a.value;
            return b.score < a.score;
        }
        if (b.score !== a.score) return b.score < a.score;
        return b.value > a.value;
    };

    const run = (mode) => {
        const d = Array.from({ length: n + 1 }, () => Array(need + 1).fill(null));
        d[0][0] = { score: 0, value: 0, bag: { stones: {}, silver: 0 }, from: null };

        for (let i = 0; i < n; i++) {
            for (let k = 0; k <= need; k++) {
                const cur = d[i][k];
                if (!cur) continue;

                if (k === need) {
                    const stay = { score: cur.score, value: cur.value, bag: cur.bag, from: { i, k, action: 'done', seq: i } };
                    if (better(d[i + 1][k], stay, mode)) d[i + 1][k] = stay;
                    continue;
                }

                const level = startLevel + k;
                if (level >= 15) continue;
                const c = strongAttemptCost(needLv, level);
                if (!c) continue;

                const nextBag = {
                    stones: { ...cur.bag.stones, [c.mat]: (cur.bag.stones[c.mat] || 0) + c.num },
                    silver: cur.bag.silver + c.silver,
                };
                const sc = costScore(nextBag);
                const grade = grades[i];
                const add = Math.floor([0, 600, 700, 800, 1000][grade] * c.qhcd);

                const skipSt = {
                    score: sc, value: cur.value, bag: nextBag,
                    from: { i, k, action: 'skip', seq: i, level, grade, add },
                };
                if (better(d[i + 1][k], skipSt, mode)) d[i + 1][k] = skipSt;

                if (grade >= minGrade) {
                    const accSt = {
                        score: sc, value: cur.value + add, bag: nextBag,
                        from: { i, k, action: 'accept', seq: i, level, grade, add },
                    };
                    if (better(d[i + 1][k + 1], accSt, mode)) d[i + 1][k + 1] = accSt;
                }
            }
        }

        let best = null;
        let bestI = -1;
        for (let i = 0; i <= n; i++) {
            const st = d[i][need];
            if (!st) continue;
            if (better(best, st, mode)) {
                best = st;
                bestI = i;
            }
        }
        if (!best) {
            let maxK = -1;
            for (let i = 0; i <= n; i++) {
                for (let k = 0; k <= need; k++) {
                    if (d[i][k] && k > maxK) maxK = k;
                }
            }
            return {
                ok: false,
                reason: maxK < 0 ? '가능한 경로가 없습니다.' : `시퀀스 안에서 최대 강화 단계는 +${startLevel + maxK}(목표 +${targetLevel}). 예측 횟수를 늘리거나 목표 단계를 낮추세요.`,
                reached: startLevel + Math.max(0, maxK),
            };
        }

        const accepts = new Set();
        const steps = [];
        let i = bestI;
        let k = need;
        while (i > 0 || k > 0) {
            const st = d[i][k];
            if (!st || !st.from) break;
            const f = st.from;
            if (f.action === 'accept') {
                accepts.add(f.seq + 1);
                steps.push({ index: f.seq + 1, action: '수락', level: f.level, grade: f.grade, add: f.add });
                i = f.i;
                k = f.k;
            } else if (f.action === 'skip') {
                steps.push({ index: f.seq + 1, action: '취소', level: f.level, grade: f.grade, add: f.add });
                i = f.i;
                k = f.k;
            } else {
                i = f.i;
                k = f.k;
            }
        }
        steps.reverse();
        return {
            ok: true,
            mode,
            accepts,
            steps,
            bag: best.bag,
            value: best.value,
            reached: targetLevel,
            attempts: steps.filter(s => s.action !== 'done').length,
        };
    };

    return { minCost: run('minCost'), maxValue: run('maxValue') };
}

function collectEquipsFromSave(data) {
    const root = Array.isArray(data) ? data[0] : data;
    const out = [];
    const seen = new Set();

    const pushList = (list, src, equipped) => {
        if (!list) return;
        const arr = Array.isArray(list) ? list : Object.values(list);
        for (const raw of arr) {
            if (!raw || (raw.ID == null && raw.id == null)) continue;
            const id = raw.ID ?? raw.id;
            if (!EQUIP_DATA.equipment[String(id)]) continue;
            if (raw.CZSeed == null && raw.S == null && !raw.EnExts && raw.Color == null) continue;
            const inst = toEquipInstance(raw, src, equipped);
            const key = inst.only_id || `${src}:${inst.id}:${inst.CZSeed}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push(inst);
        }
    };

    const asRoleList = (v) => {
        if (!v) return [];
        if (Array.isArray(v)) return v;
        if (typeof v === 'object') return Object.values(v);
        return [];
    };

    pushList(root.MainRole?.Equips, '주인공 장비', true);
    asRoleList(root.Roles).forEach((r, i) => {
        const name = r.Name || r.name || `동료${i + 1}`;
        pushList(r.Equips, name, true);
    });
    asRoleList(root.Leavers).forEach((r, i) => {
        const name = r.Name || r.name || `이탈 동료${i + 1}`;
        pushList(r.Equips, name, true);
    });
    pushList(root.Equips, '가방', false);
    const depots = root.EncryptDepots || root.Depots || {};
    for (const [depotId, depot] of Object.entries(depots)) {
        const list = depot?.Depots || depot?.Items || depot;
        const label = depot?.Name || depot?.name || `창고:${depotId}`;
        pushList(list, label, false);
    }

    return out;
}

function runtimeKey(eq) {
    return String(eq.only_id || `${eq.id}_${eq.CZSeed}_${eq.S}`);
}

function findEquipByRuntimeKey(selectId) {
    const real = saveEquips.find(e => runtimeKey(e) === selectId);
    if (real) return real;
    if (jianwangVirtualFirstSword && runtimeKey(jianwangVirtualFirstSword) === selectId) {
        return jianwangVirtualFirstSword;
    }
    return null;
}

function getRuntimeEquip(selectId) {
    const base = findEquipByRuntimeKey(selectId);
    if (!base) return null;
    return equipRuntime[selectId] || JSON.parse(JSON.stringify(toWasmEquip(base)));
}

function setRuntimeEquip(selectId, eq) {
    equipRuntime[selectId] = eq;
}


function sortedCraftsmen() {
    return Object.values(EQUIP_DATA.craftsman).sort((a, b) => {
        const pa = a.place || a.name;
        const pb = b.place || b.name;
        if (pa !== pb) return pa.localeCompare(pb, 'zh');
        return a.id - b.id;
    });
}

function papersForNpc(npcId) {
    const cm = EQUIP_DATA.craftsman[String(npcId)];
    if (!cm) return [];
    const list = [];
    const seen = new Set();
    for (const pid of cm.pf || []) {
        const paper = EQUIP_DATA.papers[String(pid)];
        if (!paper || isDummyPaperId(paper.id) || isDummyEquipId(paper.dz_equip)) continue;
        const eq = EQUIP_DATA.equipment[String(paper.dz_equip)];
        if (!eq) continue;
        seen.add(paper.id);
        list.push({
            selectId: paper.id,
            equipId: paper.dz_equip,
            label: `${koEquipName(eq.id,eq.name)} (도면 불필요 · Lv${eq.lv})`,
            paper,
            equip: eq,
        });
    }
    const zhi = cm.zhi || 'dazao';
    const allow = zhi === 'fengzhi' ? new Set([5, 6, 7]) : new Set([1, 2, 3, 4, 8, 9]);
    for (const paper of Object.values(EQUIP_DATA.papers)) {
        if (seen.has(paper.id) || isDummyPaperId(paper.id) || isDummyEquipId(paper.dz_equip)) continue;
        const eq = EQUIP_DATA.equipment[String(paper.dz_equip)];
        if (!eq || !allow.has(eq.type)) continue;
        list.push({
            selectId: paper.id,
            equipId: paper.dz_equip,
            label: `${koEquipName(eq.id,eq.name)} (${KO_PAPER_NAMES[String(paper.id)]||'도면'} · Lv${eq.lv})`,
            paper,
            equip: eq,
        });
    }
    list.sort((a, b) => (b.equip.lv - a.equip.lv) || a.label.localeCompare(b.label, 'zh'));
    return list;
}

function fillNpcSelect() {
    const sel = document.getElementById('npcSelect');
    sel.innerHTML = '';
    for (const cm of sortedCraftsmen()) {
        const opt = document.createElement('option');
        opt.value = cm.id;
        opt.textContent = KO_NPC_NAMES[String(cm.id)] || `제작 NPC #${cm.id}`;
        sel.appendChild(opt);
    }
    for (const id of ['40520', '32180', '31230', '32256']) {
        if (EQUIP_DATA.craftsman[id]) { sel.value = id; break; }
    }
}

function fillPaperSelect() {
    const npcId = Number(document.getElementById('npcSelect').value);
    const sel = document.getElementById('paperSelect');
    const filter = (document.getElementById('paperFilter')?.value || '').trim().toLowerCase();
    const prev = sel.value;
    sel.innerHTML = '';
    let matched = 0;
    for (const it of papersForNpc(npcId)) {
        const craftLv = Number(it.equip?.lv || 0);
        const craftId = Number(it.equipId || it.equip?.id || 0);
        // 제작 화면은 실제 사용 범위만: 90급 + 100급 영호아대(ID 5021).
        if (craftLv < 90) continue;
        if (craftLv === 100 && craftId !== 5021) continue;
        if (craftLv > 100) continue;
        if (filter) {
            const hay = `${it.label} ${it.equip?.name || ''}`.toLowerCase();
            if (!hay.includes(filter)) continue;
        }
        const opt = document.createElement('option');
        opt.value = JSON.stringify({
            selectId: it.selectId,
            equipId: it.equipId,
            minColor: it.paper.min_color,
            maxColor: it.paper.max_color,
        });
        opt.textContent = it.label;
        sel.appendChild(opt);
        matched++;
    }
    if (!matched) {
        sel.innerHTML = '<option value="">일치하는 장비 없음</option>';
    } else if (prev) {
        const still = [...sel.options].some(o => o.value === prev);
        if (still) sel.value = prev;
    }
    fillSpecialSelect();
    updateMakeHints();
}

function fillSpecialSelect() {
    const sel = document.getElementById('specialSelect');
    if (!sel) return;
    const previous = sel.value;
    let meta = null;
    try { meta = JSON.parse(document.getElementById('paperSelect')?.value || ''); }
    catch { }
    const equip = meta ? EQUIP_DATA.equipment[String(meta.equipId)] : null;
    sel.innerHTML = '<option value="0">특수재료 없음</option>';
    const materials = equip ? specialMaterialsForEquip(equip) : [];
    for (const sp of materials) {
        const opt = document.createElement('option');
        opt.value = sp.id;
        opt.textContent = specialMaterialDisplayName361(sp);
        sel.appendChild(opt);
    }
    if (previous && [...sel.options].some(option => option.value === previous)) {
        sel.value = previous;
    }
}

function currentMakeRequest() {
    const npcId = Number(document.getElementById('npcSelect').value);
    let meta;
    try { meta = JSON.parse(document.getElementById('paperSelect').value); }
    catch { return null; }
    return {
        npc_id: npcId,
        select_id: meta.selectId,
        equip_id: meta.equipId,
        special_id: Number(document.getElementById('specialSelect').value) || 0,
        min_color: meta.minColor,
        max_color: meta.maxColor,
    };
}

function makeRequestValidationError(req) {
    if (!req) return '대상 장비를 선택하세요';
    const equip = EQUIP_DATA.equipment[String(req.equip_id)];
    if (!equip) return `대상 장비 ${req.equip_id} 없음`;
    if (!req.special_id) return '';
    const material = EQUIP_DATA.special[String(req.special_id)];
    if (!material) return `특수재료 ${req.special_id} 없음`;
    if (!specialMaterialSupportsEquip(material, equip)) {
        return `특수재료「${material.name || material.id}」장비에 적용할 수 없음「${equip.name || equip.id}」`;
    }
    return '';
}

function requireCurrentMakeRequest() {
    const req = currentMakeRequest();
    const error = makeRequestValidationError(req);
    if (error) {
        alert(error);
        return null;
    }
    return req;
}

function updateMakeHints() {
    const req = currentMakeRequest();
    const costEl = document.getElementById('costHint');
    const luckyEl = document.getElementById('luckyHint');
    if (!req) {
        costEl.textContent = '대상 장비를 선택하세요';
        luckyEl.textContent = '';
        return;
    }
    const paper = EQUIP_DATA.papers[String(req.select_id)];
    const cm = EQUIP_DATA.craftsman[String(req.npc_id)];
    const eq = EQUIP_DATA.equipment[String(req.equip_id)];
    const matName = paper && EQUIP_DATA.itemNames[String(paper.dz_mat)]
        ? EQUIP_DATA.itemNames[String(paper.dz_mat)]
        : (paper ? `재료${paper.dz_mat}` : '');
    const silver = (cm?.cost || 0) + (paper?.cost || 0);
    const freePaper = !!(cm && (cm.pf || []).map(Number).includes(Number(req.select_id)));
    if (paper) {
        const parts = [];
        if (!freePaper) parts.push(`도면「${paper.name}」×1`);
        parts.push(`${matName}×${paper.dz_num}`);
        const special = req.special_id ? EQUIP_DATA.special[String(req.special_id)] : null;
        if (special) parts.push(`특수재료「${special.name || special.id}」×1`);
        parts.push(`은전 약  ${silver}`);
        costEl.textContent = `실행 시 소모: ${parts.join('、')}(안내용)`;
    } else {
        costEl.textContent = '소모량 확인 불가';
    }

    if (!saveLoaded) {
        luckyEl.textContent = '세이브 RNG를 불러오지 않았습니다';
        luckyEl.classList.remove('pity');
        return;
    }
    const st = (makeRndSnapshot||{});
    const lucky = st?.MakeLucky?.[String(req.equip_id)]?.value ?? 0;
    const tier = Math.floor((eq?.lv || 0) / 10);
    const bucket = st?.Seeds?.[String(eq?.type)];
    const hasSeed = !!(bucket && typeof bucket === 'object' && bucket[String(tier)] != null);
    if (!hasSeed && (eq?.lv || 0) < 100) {
        luckyEl.textContent = `경고: 세이브에  Seeds[${eq?.type}][${tier}]，이 없어 예측할 수 없습니다`;
        luckyEl.classList.add('pity');
    } else if (lucky >= 10) {
        luckyEl.textContent = `천장 발동（MakeLucky=${lucky}）：다음 제작은 자색 장비 확정`;
        luckyEl.classList.add('pity');
    } else {
        luckyEl.textContent = `천장 MakeLucky=${lucky}/10 · Seeds[${eq?.type}][${tier}]`;
        luckyEl.classList.remove('pity');
    }
}

function setMakeHead() {
    setPreviewTableKind('make');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>품질</th><th>기본</th><th>일반옵션</th><th>지역 추가옵션</th><th>특수옵션</th><th>시드</th><th>표시</th><th>작업</th>
    </tr>`;
}

function setSpecialAttachHead() {
    setPreviewTableKind('special-attach');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>장비</th><th>재료</th><th>예측특수옵션</th><th>수치 배율</th><th>망정 시드 (전 → 후)</th>
    </tr>`;
}

function setPreviewTableKind(kind) {
    const table = document.getElementById('previewTable');
    if (!table) return;
    table.classList.toggle('jianwang-state-table', kind === 'jianwang-state');
}

function makeSeedKind(it) {
    if (it.pity) return 'pity';
    if (it.seed_kind === 'lucky') return 'lucky';
    return 'normal';
}

function fillMakePropFilter(items) {
    const sel = document.getElementById('makeFilterProp');
    if (!sel) return;
    const prev = sel.value;
    const keys = new Set();
    for (const it of items || []) {
        for (const list of [it.exts, it.region, it.special]) {
            for (const p of list || []) {
                if (p?.prop) keys.add(p.prop);
            }
        }
    }
    const sorted = [...keys].sort((a, b) => propLabel(a).localeCompare(propLabel(b), 'zh'));
    sel.innerHTML = '<option value="">전체</option>'
        + sorted.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(propLabel(k))}</option>`).join('');
    if (prev && keys.has(prev)) sel.value = prev;
}

function makeFilterMatch(it) {
    const color = document.getElementById('makeFilterColor')?.value || '';
    const seed = document.getElementById('makeFilterSeed')?.value || '';
    const prop = document.getElementById('makeFilterProp')?.value || '';
    if (color && String(it.color) !== color) return false;
    if (seed && makeSeedKind(it) !== seed) return false;
    if (prop) {
        const has = [...(it.exts || []), ...(it.region || []), ...(it.special || [])]
            .some(p => p?.prop === prop);
        if (!has) return false;
    }
    return true;
}

function applyMakeFilter(resetPage = false) {
    const all = tablePager.makeAllItems || [];
    tablePager.makeItems = all.filter(makeFilterMatch);
    if (resetPage) tablePager.page = 1;
    const metaFilter = document.getElementById('makeFilterMeta');
    if (metaFilter) metaFilter.textContent = `${tablePager.makeItems.length} / ${all.length}개 표시`;
    renderMakePage();
}

function renderMakePage() {
    const body = document.getElementById('previewBody');
    if (!body) return;
    const items = tablePager.makeItems || [];
    const pageSize = getPreviewPageSize();
    const start = (tablePager.page - 1) * pageSize;
    const slice = items.slice(start, start + pageSize);
    const defaultMark = escapeHtml(getDefaultMakeMark());
    if (!slice.length) {
        body.innerHTML = `<tr><td colspan="9" class="empty-row">일치하는 기록 없음</td></tr>`;
        updatePreviewPager(items.length);
        return;
    }
    body.innerHTML = slice.map(it => {
        const seedTxt = it.pity ? '천장' : (it.seed_kind === 'lucky' ? '행운' : '일반');
        const seedCls = it.seed_kind === 'lucky' || it.pity ? 'seed-tag lucky' : 'seed-tag';
        return `<tr data-make-index="${it.index}">
            <td>${it.index}</td>
            <td class="color-${it.color}">${COLOR_NAMES[it.color] || it.color}</td>
            <td>${formatBase(it.base)}</td>
            <td>${formatProps(it.exts)}</td>
            <td>${formatProps(it.region)}</td>
            <td>${formatProps(it.special)}</td>
            <td><span class="${seedCls}">${seedTxt}</span></td>
            <td><input type="text" class="mark-input make-row-mark" maxlength="40" value="${defaultMark}" placeholder="표시"></td>
            <td><button type="button" class="btn btn-wash btn-row-action btn-make-advance" data-index="${it.index}">여기까지 진행</button></td>
        </tr>`;
    }).join('');
    updatePreviewPager(items.length);
}

function renderMakePreview(resp) {
    setMakeHead();
    const body = document.getElementById('previewBody');
    const meta = document.getElementById('previewMeta');
    const filterBar = document.getElementById('makeFilterBar');
    const xlFilter = document.getElementById('xilianFilterBar');
    if (xlFilter) xlFilter.hidden = true;
    renderMakeAdvanceNotice();
    if (resp.error && (!resp.items || !resp.items.length)) {
        body.innerHTML = `<tr><td colspan="9" class="empty-row">${escapeHtml(resp.error)}</td></tr>`;
        meta.textContent = '';
        if (filterBar) filterBar.hidden = true;
        hidePreviewPager();
        return;
    }
    const items = resp.items || [];
    const purple = items.filter(i => i.color === 4).length;
    const sequenceTip = makeAdvanceNotice ? ' · 진행 후 다음 제작품부터 다시 번호가 매겨집니다' : '';
    meta.textContent = `총 ${items.length}개 · 자색 ${purple}개 · 여기까지 진행으로 해당 회차까지 적용${sequenceTip}` + (resp.error ? ` · ${resp.error}` : '');
    tablePager.mode = 'make';
    tablePager.page = 1;
    tablePager.makeAllItems = items;
    if (filterBar) {
        filterBar.hidden = false;
        document.getElementById('makeFilterColor').value = '';
        document.getElementById('makeFilterSeed').value = '';
        fillMakePropFilter(items);
        document.getElementById('makeFilterProp').value = '';
    }
    applyMakeFilter(true);
}

const SPECIAL_QUALITY_WEIGHTS = [5000, 500, 50, 5, 1];
const SPECIAL_QUALITY_RANGES = [[85, 95], [95, 105], [105, 115], [115, 125], [125, 150]];
const WHALE_MULTIPLIER = 245109059551232n;
const WHALE_INCREMENT = 48083817484545n;
const WHALE_MASK = 2147483647n;
const WHALE_REDUCTION_LIMIT = 2047483645n;

function requirePositiveInteger(value, field) {
    if (!Number.isSafeInteger(value) || value < 1) {
        throw new TypeError(`${field}은 양의 정수여야 합니다，현재 값 ${String(value)}`);
    }
    return value;
}

function drawWhaleInt(seed, maximum) {
    const validSeed = requirePositiveInteger(seed, '무작위 시드');
    const validMaximum = requirePositiveInteger(maximum, '랜덤 상한');
    const mixed = BigInt.asUintN(
        64,
        (BigInt(validSeed) + BigInt(validMaximum)) * WHALE_MULTIPLIER + WHALE_INCREMENT,
    );
    const raw = (mixed >> 17n) & WHALE_MASK;
    const nextSeed = Number((raw < WHALE_REDUCTION_LIMIT ? raw : raw - WHALE_REDUCTION_LIMIT) + 1n);
    return { seed: nextSeed, value: nextSeed % validMaximum + 1 };
}

function drawWeightedIndex(seed, weights, context) {
    if (!Array.isArray(weights) || !weights.length) {
        throw new TypeError(`${context}가중치는 비어 있을 수 없습니다`);
    }
    const validWeights = weights.map((weight, index) => {
        if (!Number.isSafeInteger(weight) || weight < 0) {
            throw new TypeError(`${context}제 ${index + 1}항목가중치는 0 이상의 정수여야 합니다`);
        }
        return weight;
    });
    const total = validWeights.reduce((sum, weight) => sum + weight, 0);
    requirePositiveInteger(total, `${context}총 가중치`);
    const draw = drawWhaleInt(seed, total);
    let cumulative = 0;
    const index = validWeights.findIndex((weight) => {
        cumulative += weight;
        return draw.value <= cumulative;
    });
    if (index < 0) throw new RangeError(`${context}무작위 값 ${draw.value}이 총 가중치를 초과했습니다:  ${total}`);
    return { seed: draw.seed, index };
}

function drawJianwangBetween(seed, minimum, maximum, context) {
    if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) || maximum < minimum) {
        throw new TypeError(`${context}범위가 올바르지 않습니다：${minimum}–${maximum}`);
    }
    const draw = drawWhaleInt(seed, maximum - minimum + 1);
    return { seed: draw.seed, value: draw.value - 1 + minimum };
}

const JIANWANG_RULE_PATCHED = 'patched';
const JIANWANG_RULE_STANDARD = 'standard';

function classifyJianwangExtSeedBatch(equip) {
    if (!equip || !isJianwangSword(equip) || !Array.isArray(equip.exts)) return null;
    const seeds = equip.exts.map(ext => Number(ext?.S || 0));
    if (seeds.length < 2 || seeds.some(seed => !Number.isSafeInteger(seed) || seed <= 0)) return null;

    // 游戏보존옵션时只覆盖下一批的一号位，不会让新生成옵션顺延。
    // 因此 3 条以上时用제 2..N 位判断“本轮新生成批次” · 一号位允许보존旧 S。
    const generatedBatch = seeds.length >= 3 ? seeds.slice(1) : seeds;
    if (new Set(generatedBatch).size === 1) return JIANWANG_RULE_PATCHED;

    // 현재已经确认的없음보존 70→80 보유품中，原项目规则会让两条新词出现不同 S。
    // 2 槽장비없음法安全剔除一号位，所以两条不同才作为原项目规则证据。
    if (seeds.length === 2) return JIANWANG_RULE_STANDARD;
    return null;
}

function detectJianwangRuleFromEquips(equips) {
    const evidence = (Array.isArray(equips) ? equips : [])
        .filter(isJianwangSword)
        .map(equip => ({ equip, rule: classifyJianwangExtSeedBatch(equip) }))
        .filter(item => item.rule);
    const patchedCount = evidence.filter(item => item.rule === JIANWANG_RULE_PATCHED).length;
    const standardCount = evidence.filter(item => item.rule === JIANWANG_RULE_STANDARD).length;

    if (standardCount > 0 && patchedCount === 0) {
        return Object.freeze({
            rule: JIANWANG_RULE_STANDARD,
            confidence: standardCount > 1 ? 'batch-consensus' : 'batch-evidence',
            reason: `${standardCount}개 보유 장비에서 새 제작 회차의 EnExts.S가 일치하지 않아 원본 규칙을 적용합니다`,
        });
    }
    if (patchedCount > 0 && standardCount === 0) {
        return Object.freeze({
            rule: JIANWANG_RULE_PATCHED,
            confidence: patchedCount > 1 ? 'batch-consensus' : 'batch-evidence',
            reason: `${patchedCount}개 보유 장비에서 새 제작 회차의 EnExts.S를 공유하므로 수정 규칙을 적용합니다`,
        });
    }
    if (standardCount > patchedCount) {
        return Object.freeze({
            rule: JIANWANG_RULE_STANDARD,
            confidence: 'batch-majority',
            reason: `보유 장비 회차 시드의 근거가 충돌합니다 (원본 ${standardCount} / 수정 ${patchedCount}). 원본 규칙을 적용합니다`,
        });
    }
    if (patchedCount > standardCount) {
        return Object.freeze({
            rule: JIANWANG_RULE_PATCHED,
            confidence: 'batch-majority',
            reason: `보유 장비 회차 시드의 근거가 충돌합니다 (수정 ${patchedCount} / 원본 ${standardCount}). 수정 규칙을 적용합니다`,
        });
    }
    return Object.freeze({
        rule: JIANWANG_RULE_PATCHED,
        confidence: evidence.length ? 'conflict-fallback' : 'fallback',
        reason: evidence.length
            ? '보유 장비 회차 시드의 근거가 같고 서로 충돌하므로 수정 규칙을 유지합니다'
            : '유효한 EnExts.S가 있는 검왕각 보유 장비가 2개 미만이므로 수정 규칙을 유지합니다',
    });
}

function currentJianwangRule() {
    return jianwangRuleDetection?.rule === JIANWANG_RULE_STANDARD
        ? JIANWANG_RULE_STANDARD
        : JIANWANG_RULE_PATCHED;
}

function generateJianwangEquip(targetId, startSeed, rule = JIANWANG_RULE_PATCHED) {
    const cfg = EQUIP_DATA.equipment[String(targetId)];
    if (!cfg || !JIANWANG_SWORD_IDS.has(Number(targetId))) {
        throw new RangeError(`유효하지 않음的검왕각대상 장비：${targetId}`);
    }
    const standard = rule === JIANWANG_RULE_STANDARD;
    let seed = requirePositiveInteger(Number(startSeed), 'CZSeed');
    seed = drawWeightedIndex(seed, JIANWANG_COLOR_ROLL_WEIGHTS, '검왕각 품질 계산').seed;
    const base = {};
    for (const prop of JIANWANG_BASE_PROP_ORDER) {
        const raw = Number(cfg.base?.[prop]) || 0;
        if (raw <= 0) continue;
        if (!standard) {
            base[prop] = raw;
            continue;
        }
        const draw = drawJianwangBetween(seed, 100, 100, `검왕각${prop}`);
        seed = draw.seed;
        base[prop] = Math.floor(raw * draw.value / 100);
    }

    const candidates = JIANWANG_EXT_PROP_ORDER.filter(prop => Number(cfg.exts?.[prop]?.[0]) > 0);
    const candidateWeights = candidates.map(prop => Math.max(0, Math.floor(Number(cfg.exts[prop][1]) || 0)));
    const slotCount = Math.max(0, Math.floor(((Number(cfg.lv) || 60) - 60) / 10) + 1);
    const exts = [];
    for (let slot = 0; slot < slotCount; slot++) {
        const propDraw = drawWeightedIndex(seed, candidateWeights, '검왕각추가 옵션');
        seed = propDraw.seed;
        const prop = candidates[propDraw.index];
        exts.push({
            prop,
            value: Number(cfg.exts[prop][0]),
        });
        if (standard) candidateWeights[propDraw.index] = 0;
    }
    return { id: Number(targetId), seedAfter: seed, base, exts };
}

function validJianwangRedSeed(value) {
    const seed = Number(value);
    return Number.isSafeInteger(seed) && seed > 0;
}

function createJianwangBlankFromRedSeed(redSeed, swordIndex = null) {
    const sourceRedSeed = requirePositiveInteger(Number(redSeed), 'RedSeeds[5707]');
    const sequenceIndex = swordIndex == null ? null : requirePositiveInteger(Number(swordIndex), '가상가방 검 번호');
    const baseSeed = Math.floor(sourceRedSeed / 10);
    const MJSeed = baseSeed + JIANWANG_BLANK_ID * JIANWANG_REDSEED_MJ_MULTIPLIER;
    const CZSeed = baseSeed + JIANWANG_BLANK_ID * JIANWANG_REDSEED_CZ_MULTIPLIER;
    requirePositiveInteger(MJSeed, '新검배 MJSeed');
    requirePositiveInteger(CZSeed, '新검배 CZSeed');
    const generated = generateJianwangEquip(JIANWANG_BLANK_ID, sourceRedSeed, JIANWANG_RULE_STANDARD);
    const nextRedSeed = drawWhaleInt(sourceRedSeed, JIANWANG_REDSEED_DRAW_MAX).seed;
    const cfg = EQUIP_DATA.equipment[String(JIANWANG_BLANK_ID)] || {};
    const equip = {
        id: JIANWANG_BLANK_ID,
        name: cfg.name || '검배',
        need_lv: Number(cfg.lv) || 60,
        typ: Number(cfg.type) || 3,
        color: 6,
        level: 0,
        lv_prop: 0,
        S: generated.seedAfter,
        MJSeed,
        CZSeed,
        XLLevel: 0,
        XLNumber: 0,
        exp: 0,
        base: generated.base,
        exts: generated.exts.map(item => ({ prop: item.prop, value: item.value })),
        specials: [],
        xilian_marks: [],
        xilian_accepted: 0,
        _source: sequenceIndex ? '제작 장비 가상가방' : '网페이지쇄검재주조',
        _equipped: false,
        _crafted: false,
        _mark: '',
        _jianwangRebuilt: true,
        _jianwangSwordIndex: sequenceIndex,
    };
    return {
        redSeedBefore: sourceRedSeed,
        redSeedAfter: nextRedSeed,
        baseSeed,
        MJSeed,
        CZSeed,
        S: generated.seedAfter,
        swordIndex: sequenceIndex,
        base: generated.base,
        exts: generated.exts.map(item => ({ prop: item.prop, value: item.value })),
        equip,
    };
}

function createJianwangVirtualFirstSword(redSeed) {
    const created = createJianwangBlankFromRedSeed(redSeed, 1);
    return {
        ...created,
        equip: {
            ...created.equip,
            _source: '가상 검배',
            _jianwangRebuilt: false,
            _jianwangVirtualFirst: true,
            _jianwangSwordIndex: 1,
            _jianwangNextRedSeed: created.redSeedAfter,
        },
    };
}

function refreshJianwangVirtualFirstSword() {
    if (jianwangVirtualFirstSword) delete equipRuntime[runtimeKey(jianwangVirtualFirstSword)];
    jianwangVirtualFirstSword = null;
    if (saveEquips.some(isJianwangSword) || !validJianwangRedSeed(jianwangRedSeed)) return;
    const created = createJianwangVirtualFirstSword(jianwangRedSeed);
    jianwangVirtualFirstSword = created.equip;
    const key = runtimeKey(jianwangVirtualFirstSword);
    const full = {
        ...jianwangVirtualFirstSword,
        ...toWasmEquip(jianwangVirtualFirstSword),
        xilian_marks: [...(jianwangVirtualFirstSword.xilian_marks || [])],
    };
    equipRuntime[key] = JSON.parse(JSON.stringify(full));
}

function jianwangNextRedSeedForEquip(equip) {
    const virtualNext = Number(equip?._jianwangNextRedSeed);
    return validJianwangRedSeed(virtualNext) ? virtualNext : jianwangRedSeed;
}

function predictJianwangFutureBlanks(startRedSeed, count = 1) {
    const total = Number(count);
    if (!Number.isSafeInteger(total) || total < 1 || total > PREVIEW_MAX) {
        throw new RangeError(`예측 횟수는 1–${PREVIEW_MAX} 정수여야 합니다`);
    }
    let redSeed = requirePositiveInteger(Number(startRedSeed), 'RedSeeds[5707]');
    const rows = [];
    for (let index = 1; index <= total; index++) {
        const created = createJianwangBlankFromRedSeed(redSeed);
        rows.push({ index, ...created });
        redSeed = created.redSeedAfter;
    }
    return rows;
}

function jianwangShatterRouteId(equip) {
    const routeId = JIANWANG_SHATTER_ROUTE_IDS[Number(equip?.id)];
    if (!routeId) throw new TypeError('90급 보검 또는 100급 신병만 쇄검 재주조할 수 있습니다');
    return routeId;
}

function predictJianwangShatterRebuild(equip, action, redSeed) {
    if (!equip || !isJianwangSword(equip)) throw new TypeError('검왕각 보유 장비 또는 가상 검배');
    const id = Number(equip.id);
    const isNinety = action === JIANWANG_SHATTER_90 && JIANWANG_LEVEL_90_IDS.has(id);
    const isHundred = action === JIANWANG_SHATTER_100 && JIANWANG_LEVEL_100_IDS.has(id);
    if (!isNinety && !isHundred) {
        throw new RangeError(action === JIANWANG_SHATTER_90
            ? '90레벨쇄검에만 사용할 수 있습니다5710～5713'
            : '100레벨 신병 분해에만 사용할 수 있습니다5714～5717');
    }
    const nextSwordIndex = Math.max(0, Math.floor(Number(equip._jianwangSwordIndex) || 0)) + 1;
    const created = createJianwangBlankFromRedSeed(redSeed, nextSwordIndex);
    const fromStage = jianwangStageName(equip);
    return {
        index: 1,
        action,
        routeId: jianwangShatterRouteId(equip),
        fromId: id,
        toId: JIANWANG_BLANK_ID,
        fromName: fromStage,
        toName: jianwangStageName(created.equip),
        shatterLabel: isNinety ? '90레벨쇄검' : '100레벨 신병 분해',
        cost: '쇄검 반환: 검배 6518×1, 설은 3024×200, 자금 3025×300, 청금석 2000×10, 운철 2020×2, 공헌 -500, 쇄검 횟수 +1 · 재주조: 검배 6518×1, 설은 3024×200, 청금석 2000×10, 공헌 -500',
        ...created,
    };
}

function resolveJianwangCycleRouteId(equip, requestedRouteId = null) {
    if (!equip || !isJianwangSword(equip)) throw new TypeError('검왕각 검배或보검');
    const id = Number(equip.id);
    const fixedRouteId = JIANWANG_SHATTER_ROUTE_IDS[id];
    if (fixedRouteId) return fixedRouteId;
    if (![5707, 5708, 5709].includes(id)) throw new TypeError('현재 검왕각 장비는 쇄검 예측에 사용할 수 없습니다');
    const routeId = Number(requestedRouteId);
    if (!JIANWANG_LEVEL_90_IDS.has(routeId)) throw new TypeError('90급 보검 경로를 선택하세요');
    return routeId;
}

function prepareJianwangCycleStart(equip, routeId, rule = currentJianwangRule()) {
    let current = JSON.parse(JSON.stringify(equip));
    const rows = [];
    const targets = [];
    if (Number(current.id) === 5707) targets.push(5708, 5709, routeId);
    else if (Number(current.id) === 5708) targets.push(5709, routeId);
    else if (Number(current.id) === 5709) targets.push(routeId);
    for (const targetId of targets) {
        const row = predictJianwangStateSequence(current, `grow:${targetId}`, 1, 0, 0, rule)[0];
        current = JSON.parse(JSON.stringify(row.equip));
        rows.push({ ...row, index: rows.length + 1 });
    }
    return { equip: current, rows };
}

function predictJianwangShatterCycle(equip, startRedSeed, count = 1, rule = currentJianwangRule(), requestedRouteId = null) {
    if (!equip || !isJianwangSword(equip)) {
        throw new TypeError('쇄검 예측은검왕각5707～5717보유 장비 또는 가상 검배시작');
    }
    const total = Number(count);
    if (!Number.isSafeInteger(total) || total < 1 || total > PREVIEW_MAX) {
        throw new RangeError(`순환 횟수는 1–${PREVIEW_MAX} 정수여야 합니다`);
    }
    const initial = JSON.parse(JSON.stringify(equip));
    const routeId = resolveJianwangCycleRouteId(initial, requestedRouteId);
    const prepared = prepareJianwangCycleStart(initial, routeId, rule);
    let current = prepared.equip;
    let redSeed = requirePositiveInteger(Number(startRedSeed), 'RedSeeds[5707]');
    const initialId = Number(initial.id);
    const entryNote = JIANWANG_LEVEL_100_IDS.has(initialId)
        ? `${jianwangStageName(initial)} 신병 분해 후 첫 회차 시작`
        : prepared.rows.length
            ? `${jianwangStageName(initial)} 보존 없이 ${jianwangStageName(current)}까지 승련 후 쇄검 첫 회차 시작`
            : `${jianwangStageName(initial)}바로 쇄검 후 첫 순환에 진입`;
    const pages = [];
    for (let cycle = 1; cycle <= total; cycle++) {
        const shatterAction = JIANWANG_LEVEL_100_IDS.has(Number(current.id))
            ? JIANWANG_SHATTER_100
            : JIANWANG_SHATTER_90;
        const shatter = predictJianwangShatterRebuild(current, shatterAction, redSeed);
        let stage = JSON.parse(JSON.stringify(shatter.equip));
        const rows = [{
            index: 1,
            action: 'blank',
            fromId: Number(current.id),
            toId: JIANWANG_BLANK_ID,
            fromName: jianwangStageName(current),
            toName: jianwangStageName(stage),
            seedBefore: Number(stage.CZSeed),
            seedAfter: Number(stage.CZSeed),
            base: stage.base || {},
            exts: stage.exts || [],
            kept: null,
            cost: shatter.cost,
            shatterLabel: shatter.shatterLabel,
            equip: JSON.parse(JSON.stringify(stage)),
            redSeedBefore: shatter.redSeedBefore,
            redSeedAfter: shatter.redSeedAfter,
        }];
        const growActions = ['grow:5708', 'grow:5709', `grow:${routeId}`];
        for (const action of growActions) {
            const row = predictJianwangStateSequence(stage, action, 1, 0, 0, rule)[0];
            stage = JSON.parse(JSON.stringify(row.equip));
            rows.push({ ...row, index: rows.length + 1 });
        }
        const reforges = predictJianwangStateSequence(stage, 'reforge', JIANWANG_REFORGE_LIMIT, 0, 0, rule);
        for (const row of reforges) {
            stage = JSON.parse(JSON.stringify(row.equip));
            rows.push({ ...row, index: rows.length + 1 });
        }
        pages.push({
            cycle,
            swordIndex: Number(shatter.equip._jianwangSwordIndex) || cycle,
            routeId,
            name: shatter.equip.name,
            entryNote: cycle === 1 ? entryNote : '',
            initialPreparation: cycle === 1 ? prepared.rows : [],
            shatterLabel: shatter.shatterLabel,
            blank: JSON.parse(JSON.stringify(shatter.equip)),
            finalEquip: JSON.parse(JSON.stringify(stage)),
            redSeedBefore: shatter.redSeedBefore,
            redSeedAfter: shatter.redSeedAfter,
            rows,
        });
        current = stage;
        redSeed = shatter.redSeedAfter;
    }
    return pages;
}

function requireJianwangKeepIndex(equip, action, keepIndex) {
    const index = Number(keepIndex) || 0;
    const limit = jianwangKeepLimit(equip, action);
    if (!Number.isSafeInteger(index) || index < 0 || index > limit) {
        throw new RangeError(`보존 슬롯은 0–${limit} 정수여야 합니다`);
    }
    return index;
}

function predictJianwangGrow(equip, targetId, keepIndex = 0, rule = currentJianwangRule()) {
    if (!equip || !isJianwangSword(equip)) throw new TypeError('검왕각 보유 장비 또는 가상 검배');
    if (!validJianwangCZSeed(equip)) throw new TypeError('선택한 보유 장비의 CZSeed가 유효하지 않습니다');
    const fromId = Number(equip.id);
    const target = Number(targetId);
    const action = target === fromId ? 'reforge' : `grow:${target}`;
    const allowed = target === fromId
        ? JIANWANG_LEVEL_90_IDS.has(fromId)
        : (JIANWANG_GROW_TARGETS[fromId] || []).includes(target);
    if (!allowed) throw new RangeError(`다음 단계에서 전환할 수 없습니다:  ${fromId} 성장到 ${target}`);
    const index = requireJianwangKeepIndex(equip, action, keepIndex);
    const generated = generateJianwangEquip(target, Number(equip.CZSeed), rule);
    const exts = generated.exts.map(item => ({ prop: item.prop, value: item.value }));
    if (index > 0) {
        const kept = equip.exts[index - 1];
        exts.splice(0, 1);
        exts.unshift({ prop: kept.prop, value: kept.value });
    }
    const cfg = EQUIP_DATA.equipment[String(target)];
    return {
        ...JSON.parse(JSON.stringify(equip)),
        id: target,
        name: cfg.name,
        need_lv: cfg.lv,
        typ: cfg.type,
        color: 6,
        exp: target === fromId ? Number(equip.exp) || 0 : 0,
        base: generated.base,
        exts,
        CZSeed: generated.seedAfter,
    };
}

function predictJianwangAscend(equip, targetId) {
    if (!equip || !JIANWANG_LEVEL_90_IDS.has(Number(equip.id))) {
        throw new TypeError('세이브에 있는 90급 검왕각 보검만 100급 신병으로 승련할 수 있습니다');
    }
    const target = Number(targetId);
    if (JIANWANG_LEVEL_100_TARGETS[Number(equip.id)] !== target) {
        throw new RangeError(`90레벨보검 ${equip.id} 다음으로 전환할 수 없습니다:  ${target}`);
    }
    const cfg = EQUIP_DATA.equipment[String(target)];
    return {
        ...JSON.parse(JSON.stringify(equip)),
        id: target,
        name: cfg.name,
        need_lv: cfg.lv,
        typ: cfg.type,
        color: 6,
        exp: 0,
        base: { ...(cfg.base || {}) },
        exts: (equip.exts || []).slice(0, 6).map(item => ({ prop: item.prop, value: item.value })),
        CZSeed: equip.CZSeed,
    };
}

function predictJianwangStateSequence(equip, action, count = 1, keepIndex = 0, completedReforges = 0, rule = currentJianwangRule()) {
    if (!equip) throw new TypeError('검왕각 보유 장비 또는 가상 검배');
    const total = action === 'reforge' ? Number(count) : 1;
    if (!Number.isSafeInteger(total) || total < 1 || total > PREVIEW_MAX) {
        throw new RangeError(`예측 횟수는 1~${PREVIEW_MAX}의 정수여야 합니다`);
    }
    if (action === 'reforge') {
        const completed = Math.max(0, Math.floor(Number(completedReforges) || 0));
        const remaining = Math.max(0, JIANWANG_REFORGE_LIMIT - completed);
        if (total > remaining) {
            throw new RangeError(remaining > 0
                ? `이 경로에서 이미 재주조 ${completed}회, 남은 횟수  ${remaining}회 예측 가능`
                : `이 경로에서 이미 재주조 ${completed}회 재주조되어 ${JIANWANG_REFORGE_LIMIT}회 상한에 도달했습니다`);
        }
    }
    let current = JSON.parse(JSON.stringify(equip));
    const rows = [];
    for (let index = 1; index <= total; index++) {
        const before = current;
        if (action === 'reforge') {
            current = predictJianwangGrow(current, current.id, keepIndex, rule);
        } else if (action.startsWith('grow:')) {
            current = predictJianwangGrow(current, Number(action.split(':')[1]), keepIndex, rule);
        } else if (action.startsWith('ascend:')) {
            current = predictJianwangAscend(current, Number(action.split(':')[1]));
        } else {
            throw new RangeError(`지원하지 않는 검왕각 경로：${action}`);
        }
        const kept = Number(keepIndex) > 0 ? before.exts?.[Number(keepIndex) - 1] : null;
        rows.push({
            index,
            action,
            fromId: Number(before.id),
            toId: Number(current.id),
            fromName: jianwangStageName(before),
            toName: jianwangStageName(current),
            seedBefore: Number(before.CZSeed),
            seedAfter: Number(current.CZSeed),
            base: current.base || {},
            exts: current.exts || [],
            kept: kept ? { prop: kept.prop, value: kept.value } : null,
            cost: action === 'reforge'
                ? jianwangReforgeCost(Number(completedReforges) + index)
                : jianwangCostText(before, action, index),
            equip: JSON.parse(JSON.stringify(current)),
        });
    }
    return rows;
}

function requireSpecialMaterial(material, equip) {
    if (!material || typeof material !== 'object' || Array.isArray(material)) {
        throw new TypeError('특수재료형식이 올바르지 않습니다');
    }
    if (!Number.isSafeInteger(material.id) || typeof material.name !== 'string' || !material.name) {
        throw new TypeError('특수재료에 유효한 ID 또는 이름이 없습니다');
    }
    if (!specialMaterialSupportsEquip(material, equip)) {
        throw new RangeError(`특수재료「${material.name}」장비에 적용할 수 없음「${equip.name}」`);
    }
    if (!Array.isArray(material.prop) || !material.prop.length) {
        throw new TypeError(`특수재료「${material.name}」누락옵션가중치`);
    }
    if (!material.lvs || typeof material.lvs !== 'object' || Array.isArray(material.lvs)) {
        throw new TypeError(`특수재료「${material.name}」누락等레벨수치`);
    }
    return material;
}

function specialMaterialParts(material) {
    if (!Array.isArray(material.part)) {
        throw new TypeError(`특수재료「${material.name}」의 적용 부위 형식이 올바르지 않습니다`);
    }
    if (material.part.length) return material.part;
    return SPECIAL_MATERIAL_PART_OVERRIDES[String(material.id)] || [];
}

function specialMaterialSupportsEquip(material, equip) {
    const equipType = equip && (equip.typ != null ? equip.typ : equip.type);
    return specialMaterialParts(material).includes(equipType);
}

function clearMakeAdvanceNotice() {
    makeAdvanceNotice = null;
    renderMakeAdvanceNotice();
}

function setMakeAdvanceNotice(result, crafted, advancedCount) {
    const n = Math.max(1, Math.floor(Number(advancedCount) || 1));
    const rawColor = Number(result?.color);
    const color = Number.isSafeInteger(rawColor) && rawColor >= 1 && rawColor <= 6 ? rawColor : 1;
    const rawOnlyId = Number(crafted?.only_id);
    makeAdvanceNotice = {
        advancedCount: n,
        result: {
            name: result?.name || String(result?.equip_id || '장비'),
            color,
            base: result?.base || {},
            exts: result?.exts || [],
            region: result?.region || [],
            special: result?.special || [],
            seed_kind: result?.seed_kind || 'normal',
            pity: !!result?.pity,
        },
        onlyId: Number.isSafeInteger(rawOnlyId) && rawOnlyId > 0 ? rawOnlyId : null,
        mark: crafted?._mark || '',
    };
    renderMakeAdvanceNotice();
}

function renderMakeAdvanceNotice() {
    const box = document.getElementById('makeAdvanceNotice');
    if (!box) return;
    if (!makeAdvanceNotice || currentTab !== 'make') {
        box.hidden = true;
        box.innerHTML = '';
        return;
    }
    const { advancedCount: n, result, onlyId, mark } = makeAdvanceNotice;
    const color = COLOR_NAMES[result.color] || result.color;
    const seed = result.pity ? '천장' : (result.seed_kind === 'lucky' ? '행운' : '일반');
    const middle = n > 1 ? `앞의 ${n - 1}개는 제작만 진행하고 가방에 추가하지 않았습니다 · ` : '';
    const bag = onlyId ? `제작 장비 가상가방에 추가됨 #${onlyId}` : '진행 완료';
    const markText = mark ? ` · 표시「${escapeHtml(mark)}」` : '';
    box.innerHTML = `<div class="make-advance-notice-head">
        <span class="make-advance-notice-title">이번 적용 결과：${escapeHtml(result.name)} · <span class="color-${result.color}">${escapeHtml(String(color))}</span> · ${escapeHtml(seed)}${markText}</span>
        <span class="make-advance-notice-sequence">${middle}제 ${n} 件${bag} · 아래 표는 다음 제작부터 다시 번호를 매깁니다</span>
    </div>
    <div class="make-advance-notice-details">
        <div class="make-advance-notice-detail"><strong>기본옵션</strong>${formatBase(result.base)}</div>
        <div class="make-advance-notice-detail"><strong>일반 추가옵션</strong>${formatProps(result.exts)}</div>
        <div class="make-advance-notice-detail"><strong>지역 추가옵션</strong>${formatProps(result.region)}</div>
        <div class="make-advance-notice-detail"><strong>특수재료</strong>${formatProps(result.special)}</div>
    </div>`;
    box.hidden = false;
}

function specialMaterialProperties(material) {
    return material.prop.map((entry, index) => {
        if (!Array.isArray(entry) || entry.length < 2 || typeof entry[0] !== 'string' || !entry[0]) {
            throw new TypeError(`특수재료「${material.name}」제 ${index + 1}항목옵션형식유효하지 않음`);
        }
        if (!Number.isSafeInteger(entry[1]) || entry[1] < 0) {
            throw new TypeError(`특수재료「${material.name}」제 ${index + 1}항목옵션가중치유효하지 않음`);
        }
        return { prop: entry[0], weight: entry[1] };
    });
}

function specialMaterialBaseValue(material, equipLevel, propertyIndex) {
    const level = requirePositiveInteger(equipLevel, '장비 레벨');
    const raw = material.lvs[`lv${level}`];
    if (raw === undefined) {
        throw new RangeError(`특수재료「${material.name}」Lv 데이터 없음${level} 수치`);
    }
    const value = Array.isArray(raw) ? raw[propertyIndex] : raw;
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new TypeError(`특수재료「${material.name}」의  lv${level} 제 ${propertyIndex + 1}항목수치유효하지 않음`);
    }
    return value;
}

function scaleSpecialMaterialValue(baseValue, factor) {
    if (baseValue < 1) return baseValue * factor / 100;
    return Math.max(1, Math.floor(baseValue * factor / 100));
}

function predictSpecialAttachSequence(equip, material, count) {
    if (!equip || typeof equip !== 'object' || Array.isArray(equip)) {
        throw new TypeError('대상 장비형식이 올바르지 않습니다');
    }
    const validCount = requirePositiveInteger(count, '예측 횟수');
    const validMaterial = requireSpecialMaterial(material, equip);
    const properties = specialMaterialProperties(validMaterial);
    const savedSpecialSeed = Array.isArray(equip.specials) && equip.specials.length ? Number(equip.specials[0]?.S || 0) : 0;
    let seed = Number.isSafeInteger(savedSpecialSeed) && savedSpecialSeed > 0
        ? savedSpecialSeed
        : requirePositiveInteger(equip.MJSeed, `장비 「${equip.name}」의  MJSeed`);
    const items = [];
    for (let index = 1; index <= validCount; index += 1) {
        const seedBefore = seed;
        const propertyDraw = drawWeightedIndex(seed, properties.map(item => item.weight), '재료옵션');
        seed = propertyDraw.seed;
        const qualityDraw = drawWeightedIndex(seed, SPECIAL_QUALITY_WEIGHTS, '재료품질');
        seed = qualityDraw.seed;
        const range = SPECIAL_QUALITY_RANGES[qualityDraw.index];
        const factorDraw = drawWhaleInt(seed, range[1] - range[0] + 1);
        seed = factorDraw.seed;
        const factor = range[0] + factorDraw.value - 1;
        const selected = properties[propertyDraw.index];
        const baseValue = specialMaterialBaseValue(validMaterial, equip.need_lv, propertyDraw.index);
        items.push({
            index,
            equipName: equip.name,
            materialName: validMaterial.name,
            prop: selected.prop,
            value: scaleSpecialMaterialValue(baseValue, factor),
            factor,
            factorMin: range[0],
            factorMax: range[1],
            seedBefore,
            seedAfter: seed,
        });
    }
    const maxValue = Math.max(...items.map(item => item.value));
    return items.map(item => ({ ...item, isBest: item.value === maxValue }));
}

function renderSpecialAttachPage() {
    const body = document.getElementById('previewBody');
    if (!body) return;
    const items = tablePager.specialAttachItems || [];
    const pageSize = getPreviewPageSize();
    const start = (tablePager.page - 1) * pageSize;
    const slice = items.slice(start, start + pageSize);
    if (!slice.length) {
        body.innerHTML = '<tr><td colspan="6" class="empty-row">예측 기록 없음</td></tr>';
        updatePreviewPager(items.length);
        return;
    }
    body.innerHTML = slice.map(item => `<tr class="${item.isBest ? 'special-attach-best' : ''}">
        <td>${item.index}</td>
        <td>${escapeHtml(item.equipName)}</td>
        <td>${escapeHtml(item.materialName)}</td>
        <td class="special-attach-value">${escapeHtml(propLabel(item.prop))}+${formatPropValue(item.prop, item.value)}</td>
        <td>${item.factor}% · 범위 ${item.factorMin}–${item.factorMax}%${item.isBest ? ' · 최고' : ''}</td>
        <td>${item.seedBefore} → ${item.seedAfter}</td>
    </tr>`).join('');
    updatePreviewPager(items.length);
}

function renderSpecialAttachPreview(items) {
    setSpecialAttachHead();
    const meta = document.getElementById('previewMeta');
    const makeFilter = document.getElementById('makeFilterBar');
    const xilianFilter = document.getElementById('xilianFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    if (xilianFilter) xilianFilter.hidden = true;
    const bestIndexes = items.filter(item => item.isBest).map(item => item.index).join('、');
    tablePager.mode = 'specialAttach';
    tablePager.page = 1;
    tablePager.specialAttachItems = items;
    if (meta) meta.textContent = `연속 망정 ${items.length}회 · 최대값 위치: 제 ${bestIndexes}회 · 읽기 전용 예측 · 망정 시드 변경 없음`;
    renderSpecialAttachPage();
}

function setJianwangCycleHead() {
    setPreviewTableKind('jianwang-state');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>결과</th><th>기본옵션</th><th>추가 옵션</th><th>시드 / 소모</th>
    </tr>`;
}

function renderJianwangCyclePage() {
    const body = document.getElementById('previewBody');
    const meta = document.getElementById('previewMeta');
    const pages = tablePager.jianwangCyclePages || [];
    if (!body) return;
    const page = pages[tablePager.page - 1];
    if (!page) {
        body.innerHTML = '<tr><td colspan="5" class="empty-row">쇄검 순환 기록 없음</td></tr>';
        if (meta) meta.textContent = '';
        updateJianwangCyclePager(0, 0);
        return;
    }
    setJianwangCycleHead();
    const blankName = page.blank?.name || '검배';
    if (meta) {
        const entryText = page.entryNote ? ` · ${page.entryNote}` : '';
        meta.textContent = `제작 장비 가상가방 · ${blankName} · 제 ${page.swordIndex} 번째 검 · 쇄검예측${entryText} · 이 페이지에는60→90与보존하지 않은 재주조 10회 · 예측은 실제 상태를 변경하지 않습니다`;
    }
    body.innerHTML = page.rows.map((item, rowIndex) => {
        const blank = item.action === 'blank';
        const fromCfg = EQUIP_DATA.equipment[String(item.fromId)] || {};
        const toCfg = EQUIP_DATA.equipment[String(item.toId)] || {};
        const fromLevel = Number(fromCfg.lv) || '?';
        const toLevel = Number(toCfg.lv) || '?';
        const resultName = escapeHtml(toCfg.name || item.toName || item.equip?.name || '검배');
        let resultLabel;
        if (blank) {
            resultLabel = `${item.shatterLabel || '쇄검'} → ${toLevel}레벨 · ${resultName}`;
        } else if (item.action === 'reforge') {
            const reforgeIndex = rowIndex - 3;
            resultLabel = `${toLevel}레벨재주조 第${reforgeIndex}次 · ${resultName}`;
        } else {
            resultLabel = `${fromLevel}→${toLevel} · ${resultName}`;
        }
        const base = escapeHtml(formatBase(item.base || item.equip?.base || {}));
        const props = (item.exts || item.equip?.exts || []).length
            ? (item.exts || item.equip.exts).map(prop => `<span class="jianwang-prop-token">${escapeHtml(propLabel(prop.prop))}+${formatPropValue(prop.prop, prop.value)}</span>`).join('')
            : '<span class="muted">없음</span>';
        const seedText = blank
            ? `RedSeed ${item.redSeedBefore} → ${item.redSeedAfter}<br>CZSeed ${item.seedAfter}`
            : `CZSeed ${item.seedBefore} → ${item.seedAfter}${item.seedBefore === item.seedAfter ? ' · 시드 변경 없음' : ''}`;
        const costs = String(item.cost || '—').split(/[、 · ]/)
            .filter(Boolean)
            .map(cost => `<span class="jianwang-cost-token">${escapeHtml(cost)}</span>`).join('');
        return `<tr>
            <td>${item.index}</td>
            <td class="jianwang-result-cell"><strong>${resultLabel}</strong></td>
            <td>${base}</td>
            <td><div class="jianwang-token-list">${props}</div></td>
            <td class="jianwang-result-cell"><span class="jianwang-seed">${seedText}</span><div class="jianwang-token-list jianwang-cost-list">${costs}</div></td>
        </tr>`;
    }).join('');
    updateJianwangCyclePager(pages.length, page.swordIndex);
}

function renderJianwangCyclePreview(pages) {
    const makeFilter = document.getElementById('makeFilterBar');
    const xilianFilter = document.getElementById('xilianFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    if (xilianFilter) xilianFilter.hidden = true;
    tablePager.mode = 'jianwang';
    tablePager.page = 1;
    tablePager.jianwangKind = 'cycle';
    tablePager.jianwangItems = [];
    tablePager.jianwangCyclePages = Array.isArray(pages) ? pages : [];
    renderJianwangCyclePage();
}

function renderJianwangPage() {
    if (tablePager.jianwangKind === 'cycle') {
        renderJianwangCyclePage();
        return;
    }
    const body = document.getElementById('previewBody');
    if (!body) return;
    const items = tablePager.jianwangItems || [];
    const pageSize = getPreviewPageSize();
    const start = (tablePager.page - 1) * pageSize;
    const slice = items.slice(start, start + pageSize);
    const blankKind = tablePager.jianwangKind === 'blanks' || tablePager.jianwangKind === 'shatter';
    if (!slice.length) {
        const columns = tablePager.jianwangKind === 'mangjing' ? 6 : (blankKind ? 6 : 4);
        body.innerHTML = `<tr><td colspan="${columns}" class="empty-row">보검 시퀀스 기록 없음</td></tr>`;
        updatePreviewPager(items.length);
        return;
    }
    if (tablePager.jianwangKind === 'mangjing') {
        body.innerHTML = slice.map(item => `<tr class="${item.isBest ? 'jianwang-best' : ''}">
            <td>${item.index}</td>
            <td>${escapeHtml(item.equipName)}</td>
            <td>${escapeHtml(item.materialName)}</td>
            <td class="special-attach-value">${escapeHtml(propLabel(item.prop))}+${formatPropValue(item.prop, item.value)}</td>
            <td>${item.factor}% · 범위 ${item.factorMin}–${item.factorMax}%${item.isBest ? ' · 최고' : ''}</td>
            <td>${item.seedBefore} → ${item.seedAfter}</td>
        </tr>`).join('');
    } else if (blankKind) {
        body.innerHTML = slice.map(item => {
            const resultLabel = item.shatterLabel
                ? `${escapeHtml(item.shatterLabel)} → 60레벨검배`
                : `제 ${item.index} 개이후 60레벨검배`;
            const base = escapeHtml(formatBase(item.base));
            const props = (item.exts || []).length
                ? item.exts.map(prop => `<span class="jianwang-prop-token">${escapeHtml(propLabel(prop.prop))}+${formatPropValue(prop.prop, prop.value)}</span>`).join('')
                : '<span class="muted">없음</span>';
            const seeds = `CZSeed ${item.CZSeed}<br>MJSeed ${item.MJSeed}<br>S ${item.S}`;
            const redSeed = `${item.redSeedBefore} → ${item.redSeedAfter}`;
            const resources = item.cost
                ? String(item.cost).split(' · ').map(part => `<span class="jianwang-cost-token">${escapeHtml(part)}</span>`).join('')
                : '<span class="muted">읽기 전용예측</span>';
            return `<tr>
                <td>${item.index}</td>
                <td class="jianwang-result-cell"><strong>${resultLabel}</strong><span class="jianwang-seed">${item.shatterLabel ? escapeHtml(item.fromName) : '초기 생성 규칙'}</span></td>
                <td>${base}</td>
                <td><div class="jianwang-token-list">${props}</div></td>
                <td class="jianwang-result-cell"><span class="jianwang-seed">${seeds}</span></td>
                <td class="jianwang-result-cell"><span class="jianwang-seed">RedSeed ${redSeed}</span><div class="jianwang-token-list jianwang-cost-list">${resources}</div></td>
            </tr>`;
        }).join('');
    } else {
        body.innerHTML = slice.map(item => {
            const kept = item.kept
                ? `보존 ${propLabel(item.kept.prop)}+${formatPropValue(item.kept.prop, item.kept.value)}`
                : (item.action.startsWith('ascend:') ? '기존 6개 옵션 고정 보존' : '기존 옵션 보존 안 함');
            const fromCfg = EQUIP_DATA.equipment[String(item.fromId)] || {};
            const toCfg = EQUIP_DATA.equipment[String(item.toId)] || {};
            const fromLevel = Number(fromCfg.lv) || '?';
            const toLevel = Number(toCfg.lv) || '?';
            const resultName = escapeHtml(toCfg.name || item.toName);
            const resultLabel = item.action === 'reforge'
                ? `${toLevel}레벨재주조 · ${resultName}`
                : `${fromLevel}→${toLevel} · ${resultName}`;
            const seedStatus = item.seedBefore === item.seedAfter ? ' · 시드 변경 없음' : '';
            const props = (item.exts || []).length
                ? item.exts.map(prop => `<span class="jianwang-prop-token">${escapeHtml(propLabel(prop.prop))}+${formatPropValue(prop.prop, prop.value)}</span>`).join('')
                : '<span class="muted">없음</span>';
            const costs = String(item.cost || '—').split('、')
                .map(cost => `<span class="jianwang-cost-token">${escapeHtml(cost)}</span>`).join('');
            return `<tr>
                <td>${item.index}</td>
                <td class="jianwang-result-cell"><strong>${resultLabel}</strong><span class="jianwang-seed">CZSeed ${item.seedBefore} → ${item.seedAfter}${seedStatus}</span></td>
                <td><div class="jianwang-token-list">${props}</div></td>
                <td><span class="jianwang-keep">${escapeHtml(kept)}</span><div class="jianwang-token-list jianwang-cost-list">${costs}</div></td>
            </tr>`;
        }).join('');
    }
    updatePreviewPager(items.length);
}

function setJianwangStateHead() {
    setPreviewTableKind('jianwang-state');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>결과</th><th>추가 옵션</th><th>선택 및 소모</th>
    </tr>`;
}

function setJianwangBlankHead() {
    setPreviewTableKind('jianwang-state');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>결과</th><th>기본옵션</th><th>추가 옵션</th><th>장비 시드</th><th>붉은 시드 / 재료</th>
    </tr>`;
}

function renderJianwangPreview(items, kind = 'state') {
    if (kind === 'mangjing') setSpecialAttachHead();
    else if (kind === 'blanks' || kind === 'shatter') setJianwangBlankHead();
    else setJianwangStateHead();
    const meta = document.getElementById('previewMeta');
    const makeFilter = document.getElementById('makeFilterBar');
    const xilianFilter = document.getElementById('xilianFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    if (xilianFilter) xilianFilter.hidden = true;
    tablePager.mode = 'jianwang';
    tablePager.page = 1;
    tablePager.jianwangItems = items;
    tablePager.jianwangKind = kind;
    if (meta) {
        if (kind === 'mangjing') {
            const bestIndexes = items.filter(item => item.isBest).map(item => item.index).join('、');
            meta.textContent = `검왕각망정 ${items.length}회 · 최대값 위치: 제 ${bestIndexes}회 · 매회망정×10 · 읽기 전용예측`;
        } else if (kind === 'blanks') {
            meta.textContent = `이후 60레벨검배 ${items.length} 개 · 从현재 RedSeeds[5707] 순서 계산 · 예측화면 내부 상태는 변경하지 않음`;
        } else if (kind === 'shatter') {
            meta.textContent = `${items[0]?.shatterLabel || '쇄검'} → 재주조 후 다음 60급 검배 · 예측화면 내부 상태는 변경하지 않음`;
        } else {
            meta.textContent = `선택한 검왕각 시작점 기준 · ${items.length}단계 · 예측화면 내부 상태는 변경하지 않음`;
        }
    }
    renderJianwangPage();
}


function equipOptionLabel(e, mode) {
    const wear = e._crafted ? '제작 장비' : (e._equipped ? '착용 중' : '미착용');
    const color = COLOR_NAMES[e.color] || e.color;
    const mark = e._mark ? `「${e._mark}」` : '';
    if (mode === 'strong') {
        return `${mark}${e.name} · 촉련${e.level} · LvProp${e.lv_prop} · ${wear}`;
    }
    if (mode === 'shenglian') {
        const cfg = EQUIP_DATA.equipment[String(e.id)] || {};
        const next = EQUIP_DATA.equipment[String(cfg.equ_next)] || {};
        const typ = TYPE_NAMES[e.typ] || e.typ;
        return `${mark}${e.name} · ${e.need_lv}→${next.lv || 100} · ${color} · ${typ} · ${wear}`;
    }
    return `${mark}${e.name} · ${e.need_lv}레벨 · ${color} · 옵션${e.exts.length} · ${wear}`;
}

function canPredictSpecialAttach(equip) {
    return Number.isSafeInteger(equip.MJSeed)
        && equip.MJSeed > 0
        && Object.values(EQUIP_DATA.special).some(material => specialMaterialSupportsEquip(material, equip));
}

function specialAttachEquipLabel(equip) {
    const source = equip._crafted ? '제작 장비' : (equip._equipped ? equip._source : '미착용');
    const base = equip.exts.length
        ? equip.exts.map(item => `${propLabel(item.prop)}+${formatPropValue(item.prop, item.value)}`).join(' / ')
        : '없음기본옵션';
    const current = equip.specials.length
        ? equip.specials.map(item => `${propLabel(item.prop)}+${formatPropValue(item.prop, item.value)}`).join(' / ')
        : '현재없음특수옵션';
    return `${source} · ${equip.name} · ${base} · ${current} · #${equip.only_id}`;
}

function specialMaterialDisplayName361(material) {
 const id=Number(material?.id);
 return String(material?.name||id);
}
function specialMaterialsForEquip(equip) {
    return Object.values(EQUIP_DATA.special)
        .filter(material => ![8825, 8826].includes(Number(material.id)) && specialMaterialSupportsEquip(material, equip))
        .sort((left, right) => left.id - right.id);
}

function fillSpecialAttachMaterialSelect(preserveSelection) {
    const equipSelect = document.getElementById('specialAttachEquipSelect');
    const materialSelect = document.getElementById('specialAttachMaterialSelect');
    if (!equipSelect || !materialSelect) return;
    const previous = preserveSelection ? materialSelect.value : '';
    const equip = saveEquips.find(item => runtimeKey(item) === equipSelect.value);
    materialSelect.innerHTML = '';
    if (!equip) {
        materialSelect.innerHTML = '<option value="">（먼저 선택하세요: 可예측장비）</option>';
        return;
    }
    const materials = specialMaterialsForEquip(equip);
    for (const material of materials) {
        const option = document.createElement('option');
        option.value = String(material.id);
        option.textContent = specialMaterialDisplayName361(material);
        materialSelect.appendChild(option);
    }
    if (previous && [...materialSelect.options].some(option => option.value === previous)) {
        materialSelect.value = previous;
    }
}

function fillSpecialAttachEquipSelect(preserveSelection) {
    const select = document.getElementById('specialAttachEquipSelect');
    if (!select) return;
    const previous = preserveSelection ? select.value : '';
    const equips = saveEquips.filter(e => canPredictSpecialAttach(e) && passEquipListFilter(e, 'special'));
    select.innerHTML = '';
    if (!equips.length) {
        select.innerHTML = '<option value="">(유효한 망정 시드가 있는 장비 없음)</option>';
    } else {
        for (const equip of equips) {
            const option = document.createElement('option');
            option.value = runtimeKey(equip);
            option.textContent = specialAttachEquipLabel(equip);
            select.appendChild(option);
        }
        if (previous && [...select.options].some(option => option.value === previous)) {
            select.value = previous;
        }
    }
    fillSpecialAttachMaterialSelect(preserveSelection);
    updateSpecialAttachHint();
}

function updateSpecialAttachHint() {
    const hint = document.getElementById('specialAttachHint');
    const equipSelect = document.getElementById('specialAttachEquipSelect');
    const materialSelect = document.getElementById('specialAttachMaterialSelect');
    if (!hint || !equipSelect || !materialSelect) return;
    const equip = saveEquips.find(item => runtimeKey(item) === equipSelect.value);
    const material = EQUIP_DATA.special[String(materialSelect.value)];
    if (!equip || !material) {
        hint.textContent = '세이브를 불러온 뒤 같은 장비와 재료를 선택하면 특수 옵션의 연속 교체 결과를 예측합니다';
        return;
    }
    const current = equip.specials.length
        ? equip.specials.map(item => `${propLabel(item.prop)}+${formatPropValue(item.prop, item.value)}`).join(' / ')
        : '없음';
    const savedSpecialSeed = Array.isArray(equip.specials) && equip.specials.length ? Number(equip.specials[0]?.S || 0) : 0;
    const startSeed = Number.isSafeInteger(savedSpecialSeed) && savedSpecialSeed > 0 ? savedSpecialSeed : equip.MJSeed;
    const seedSource = Number.isSafeInteger(savedSpecialSeed) && savedSpecialSeed > 0 ? 'EnSpecials.S' : 'MJSeed';
    hint.textContent = `현재 특수부가：${current} · 시작 seed=${startSeed} (${seedSource}) · 제작 시 특수부가와 망정 재부가를 분리 계산`;
}

function isJianwangSword(equip) {
    return !!equip && JIANWANG_SWORD_IDS.has(Number(equip.id));
}

function collectJianwangSwords() {
    return saveEquips
        .filter(isJianwangSword)
        .sort((a, b) => Number(a.id) - Number(b.id) || String(a._source).localeCompare(String(b._source), 'zh'));
}

function validJianwangCZSeed(equip) {
    return isJianwangSword(equip)
        && Number.isSafeInteger(Number(equip.CZSeed))
        && Number(equip.CZSeed) > 0;
}

function canPredictJianwangMangjing(equip) {
    return isJianwangSword(equip)
        && JIANWANG_LEVEL_100_IDS.has(Number(equip.id))
        && Number(equip.color) === 6
        && Array.isArray(equip.specials)
        && equip.specials.length > 0
        && Number.isSafeInteger(equip.MJSeed)
        && equip.MJSeed > 0;
}

function jianwangStageName(equip) {
    const cfg = EQUIP_DATA.equipment[String(equip?.id)] || {};
    const lv = Number(cfg.lv) || Number(equip?.need_lv) || 0;
    if (Number(equip?.id) === 5707) return '60레벨검배';
    if (Number(equip?.id) === 5708) return '70레벨검배';
    if (Number(equip?.id) === 5709) return '80레벨검배';
    if (JIANWANG_LEVEL_90_IDS.has(Number(equip?.id))) return `90레벨보검 · ${cfg.name || equip.name}`;
    if (JIANWANG_LEVEL_100_IDS.has(Number(equip?.id))) return `100레벨신병 · ${cfg.name || equip.name}`;
    return `${lv}레벨`;
}

function jianwangSwordLabel(equip) {
    const key = runtimeKey(equip);
    const current = getRuntimeEquip(key) || equip;
    const seed = JIANWANG_LEVEL_100_IDS.has(Number(current.id))
        ? `MJSeed ${current.MJSeed || '유효하지 않음'}`
        : `CZSeed ${current.CZSeed || '유효하지 않음'}`;
    if (current._jianwangVirtualFirst) {
        const name = current.name || EQUIP_DATA.equipment[String(current.id)]?.name || jianwangStageName(current);
        return `가상 검배 · ${name} · 초기 검배 · ${seed}`;
    }
    if (current._jianwangRebuilt) {
        const swordIndex = Math.max(1, Math.floor(Number(current._jianwangSwordIndex) || 1));
        const name = current.name || EQUIP_DATA.equipment[String(current.id)]?.name || jianwangStageName(current);
        return `제작 장비 가상가방 · ${name} · 제 ${swordIndex} 번째 검`;
    }
    return `${current._source || equip._source || '출처 미상'} · ${jianwangStageName(current)} · #${equip.only_id || '없음OnlyID'} · ${seed}`;
}

function jianwangActionOptions(equip) {
    if (!equip) return [];
    const id = Number(equip.id);
    if (JIANWANG_GROW_TARGETS[id]) {
        return JIANWANG_GROW_TARGETS[id].map(targetId => ({
            value: `grow:${targetId}`,
            label: `${jianwangStageName(equip)} → ${jianwangStageName({ id: targetId })}`,
        }));
    }
    if (JIANWANG_LEVEL_90_IDS.has(id)) {
        return [
            { value: 'reforge', label: `재주조 ${jianwangStageName(equip)}` },
            { value: `ascend:${JIANWANG_LEVEL_100_TARGETS[id]}`, label: `100레벨 신병으로 승련（기존 6옵션 고정 보존）` },
            { value: JIANWANG_SHATTER_90, label: '90레벨쇄검 → 재주조 후 다음 60급 검배' },
        ];
    }
    if (JIANWANG_LEVEL_100_IDS.has(id)) {
        return [
            { value: 'mangjing', label: '망정 재부가 시퀀스 보기' },
            { value: JIANWANG_SHATTER_100, label: '100레벨 신병 분해 → 재주조 후 다음 60급 검배' },
        ];
    }
    return [];
}

function jianwangKeepLimit(equip, action) {
    if (!equip || !action) return 0;
    if (action === 'reforge') return Math.min(4, equip.exts?.length || 0);
    if (action.startsWith('grow:')) {
        const byId = { 5707: 1, 5708: 2, 5709: 3 };
        return Math.min(byId[Number(equip.id)] || 0, equip.exts?.length || 0);
    }
    return 0;
}

function fillJianwangActionSelect(preserveSelection = true) {
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const actionSelect = document.getElementById('jianwangActionSelect');
    if (!equipSelect || !actionSelect) return;
    const previous = preserveSelection ? actionSelect.value : '';
    const base = findEquipByRuntimeKey(equipSelect.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const actions = jianwangActionOptions(equip);
    actionSelect.innerHTML = '';
    if (!actions.length) {
        actionSelect.innerHTML = '<option value="">（현재 시작점에서 사용할 수 있는 경로 없음）</option>';
    } else {
        for (const action of actions) {
            const option = document.createElement('option');
            option.value = action.value;
            option.textContent = action.label;
            actionSelect.appendChild(option);
        }
        if (previous && [...actionSelect.options].some(option => option.value === previous)) {
            actionSelect.value = previous;
        }
    }
    fillJianwangKeepSelect(preserveSelection);
    fillJianwangMaterialSelect(preserveSelection);
    updateJianwangControls();
}

function fillJianwangCycleRouteSelect(preserveSelection = true) {
    const routeSelect = document.getElementById('jianwangCycleRouteSelect');
    const equipSelect = document.getElementById('jianwangEquipSelect');
    if (!routeSelect || !equipSelect) return;
    const previous = preserveSelection ? routeSelect.value : '';
    const base = findEquipByRuntimeKey(equipSelect.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const fixedRouteId = equip ? JIANWANG_SHATTER_ROUTE_IDS[Number(equip.id)] : null;
    routeSelect.innerHTML = '';
    if (!equip) {
        routeSelect.innerHTML = '<option value="">（먼저 선택하세요: 검왕각 시작점）</option>';
        routeSelect.disabled = true;
        return;
    }
    if (fixedRouteId) {
        const option = document.createElement('option');
        option.value = String(fixedRouteId);
        option.textContent = jianwangStageName({ id: fixedRouteId });
        routeSelect.appendChild(option);
        routeSelect.disabled = true;
        return;
    }
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '90급 보검 경로를 선택하세요';
    routeSelect.appendChild(placeholder);
    for (const routeId of JIANWANG_GROW_TARGETS[5709]) {
        const option = document.createElement('option');
        option.value = String(routeId);
        option.textContent = jianwangStageName({ id: routeId });
        routeSelect.appendChild(option);
    }
    routeSelect.disabled = false;
    if (previous && [...routeSelect.options].some(option => option.value === previous)) {
        routeSelect.value = previous;
    }
}

function fillJianwangKeepSelect(preserveSelection = true) {
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const actionSelect = document.getElementById('jianwangActionSelect');
    const keepSelect = document.getElementById('jianwangKeepSelect');
    if (!equipSelect || !actionSelect || !keepSelect) return;
    const previous = preserveSelection ? keepSelect.value : '';
    const base = findEquipByRuntimeKey(equipSelect.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const limit = jianwangKeepLimit(equip, actionSelect.value);
    keepSelect.innerHTML = '<option value="0">보존 안 함</option>';
    for (let i = 0; i < limit; i++) {
        const prop = equip.exts[i];
        const option = document.createElement('option');
        option.value = String(i + 1);
        option.textContent = `槽 ${i + 1} · ${propLabel(prop.prop)}+${formatPropValue(prop.prop, prop.value)}`;
        keepSelect.appendChild(option);
    }
    if (previous && [...keepSelect.options].some(option => option.value === previous)) keepSelect.value = previous;
}

function jianwangMaterialsForEquip(equip) {
    const materials = specialMaterialsForEquip(equip);
    const currentProps = new Set((equip?.specials || []).map(item => item.prop));
    const matched = materials.filter(material => material.prop.some(entry => currentProps.has(entry[0])));
    return matched.length ? matched : materials;
}

function fillJianwangMaterialSelect(preserveSelection = true) {
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const materialSelect = document.getElementById('jianwangMaterialSelect');
    if (!equipSelect || !materialSelect) return;
    const previous = preserveSelection ? materialSelect.value : '';
    const base = findEquipByRuntimeKey(equipSelect.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    materialSelect.innerHTML = '';
    if (!equip) {
        materialSelect.innerHTML = '<option value="">（먼저 선택하세요: 이미 주입됨보검）</option>';
        return;
    }
    for (const material of jianwangMaterialsForEquip(equip)) {
        const option = document.createElement('option');
        option.value = String(material.id);
        option.textContent = `${material.name} · ${material.prop.map(entry => propLabel(entry[0])).join('/')}`;
        materialSelect.appendChild(option);
    }
    if (previous && [...materialSelect.options].some(option => option.value === previous)) {
        materialSelect.value = previous;
    }
}

function fillJianwangEquipSelect(preserveSelection = true) {
    const select = document.getElementById('jianwangEquipSelect');
    if (!select) return;
    const previous = preserveSelection ? select.value : '';
    const realSwords = collectJianwangSwords();
    const swords = realSwords.length
        ? realSwords
        : (jianwangVirtualFirstSword ? [jianwangVirtualFirstSword] : []);
    select.innerHTML = '';
    if (!swords.length) {
        select.innerHTML = '<option value="">（검왕각 보유 장비가 없고 첫 검을 계산할 붉은 시드도 없습니다）</option>';
    } else {
        for (const sword of swords) {
            const option = document.createElement('option');
            option.value = runtimeKey(sword);
            option.textContent = jianwangSwordLabel(sword);
            select.appendChild(option);
        }
        if (previous && [...select.options].some(option => option.value === previous)) {
            select.value = previous;
        }
    }
    fillJianwangActionSelect(preserveSelection);
    fillJianwangCycleRouteSelect(preserveSelection);
    updateJianwangHint();
    updateJianwangCycleHint();
}

function updateJianwangControls() {
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const action = document.getElementById('jianwangActionSelect')?.value || '';
    const base = findEquipByRuntimeKey(equipSelect?.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const nextRedSeed = jianwangNextRedSeedForEquip(equip);
    const keepGroup = document.getElementById('jianwangKeepGroup');
    const countGroup = document.getElementById('jianwangCountGroup');
    const materialGroup = document.getElementById('jianwangMaterialGroup');
    const countInput = document.getElementById('jianwangCount');
    if (keepGroup) keepGroup.hidden = !(action === 'reforge' || action.startsWith('grow:'));
    if (countGroup) countGroup.hidden = !(action === 'reforge' || action === 'mangjing');
    if (materialGroup) materialGroup.hidden = action !== 'mangjing';
    const completedReforges = Math.max(0, Math.floor(Number(
        jianwangReforgeCounts[String(Number(equip?.id))],
    ) || 0));
    const remainingReforges = Math.max(0, JIANWANG_REFORGE_LIMIT - completedReforges);
    const reforgeExhausted = action === 'reforge' && remainingReforges === 0;
    if (countInput) {
        countInput.disabled = reforgeExhausted;
        countInput.min = '1';
        countInput.max = String(action === 'reforge' ? remainingReforges : PREVIEW_MAX);
        if (action === 'reforge') {
            const current = Number(countInput.value);
            if (!Number.isSafeInteger(current) || current < 1 || current > remainingReforges) {
                countInput.value = '1';
            }
        }
    }
    const previewButton = document.getElementById('btnJianwangPreview');
    if (previewButton) {
        const shatter = action === JIANWANG_SHATTER_90 || action === JIANWANG_SHATTER_100;
        previewButton.disabled = reforgeExhausted || (shatter && !validJianwangRedSeed(nextRedSeed));
    }
    const applyButton = document.getElementById('btnJianwangApply');
    if (applyButton) {
        const shatter = action === JIANWANG_SHATTER_90 || action === JIANWANG_SHATTER_100;
        const deterministic = action === 'reforge' || action.startsWith('grow:') || action.startsWith('ascend:') || shatter;
        applyButton.disabled = !equip || !deterministic || reforgeExhausted
            || (shatter ? !validJianwangRedSeed(nextRedSeed)
                : (action !== '' && !action.startsWith('ascend:') && !validJianwangCZSeed(equip)));
    }
}

function findSaveScalar(root, wantedKey) {
    const seen = new Set();
    const unwrap = value => {
        if (typeof value === 'number' && Number.isFinite(value)) return value;
        if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
        if (value && typeof value === 'object') {
            for (const key of ['Value', 'value', 'V', 'v', 'Number', 'number']) {
                if (Object.prototype.hasOwnProperty.call(value, key)) {
                    const parsed = unwrap(value[key]);
                    if (parsed != null) return parsed;
                }
            }
        }
        return null;
    };
    const walk = value => {
        if (!value || typeof value !== 'object' || seen.has(value)) return null;
        seen.add(value);
        if (Object.prototype.hasOwnProperty.call(value, wantedKey)) {
            const found = unwrap(value[wantedKey]);
            if (found != null) return found;
        }
        for (const child of Object.values(value)) {
            const found = walk(child);
            if (found != null) return found;
        }
        return null;
    };
    return walk(root);
}

function jianwangReforgeCost(attemptNumber) {
    const index = Math.min(JIANWANG_REFORGE_COSTS.length - 1, Math.max(0, Number(attemptNumber) - 1));
    const [coreA, coreB] = JIANWANG_REFORGE_COSTS[index];
    return `진기×500 · 검심 6516×${coreA} · 검심 6517×${coreB}`;
}

function jianwangCostText(equip, action, sequenceIndex = 1) {
    if (!equip) return '';
    const id = Number(equip.id);
    if (action === 'reforge') {
        const completed = Number(jianwangReforgeCounts[String(Number(equip.id))]) || 0;
        return jianwangReforgeCost(completed + sequenceIndex);
    }
    if (action === 'grow:5708') return '검의150、설은×400、청금석×20、공헌×1200';
    if (action === 'grow:5709') return '검의300、자금×200、운철×1、공헌×2000';
    if (action.startsWith('grow:') && id === 5709) return '검의600、자금×400、운철×2、공헌×4000';
    if (action.startsWith('ascend:')) return '곤오석×100、운철×2、연금니×10、내력×1000、주련 진행도×10';
    if (action === 'mangjing') return '망정×10 /회';
    if (action === JIANWANG_SHATTER_90) return '90레벨쇄검 후 60레벨 검배 재제작';
    if (action === JIANWANG_SHATTER_100) return '100레벨 신병 분해 후 60레벨 검배 재제작';
    return '';
}

function updateJianwangHint() {
    const hint = document.getElementById('jianwangHint');
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const materialSelect = document.getElementById('jianwangMaterialSelect');
    if (!hint || !equipSelect || !materialSelect) return;
    const base = findEquipByRuntimeKey(equipSelect.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const nextRedSeed = jianwangNextRedSeedForEquip(equip);
    const action = document.getElementById('jianwangActionSelect')?.value || '';
    const material = EQUIP_DATA.special[String(materialSelect.value)];
    if (!equip) {
        hint.textContent = saveLoaded
            ? '현재 세이브에 검왕각 보유 장비와 유효한 MakeRnd.RedSeeds[5707] 시드가 없어 첫 검 순서를 계산할 수 없습니다'
            : '세이브를 불러오면 검왕각 장비를 자동으로 검색합니다. 보유 장비가 없으면 RedSeeds[5707]로 가상 검배를 계산합니다';
        return;
    }
    if (action === 'mangjing') {
        if (!canPredictJianwangMangjing(equip)) {
            hint.textContent = `${equip._source || base?._source || '세이브'} · ${jianwangStageName(equip)} 장비는 망정 시드가 유효하지 않거나 특수 옵션이 이미 부여되어 있어 망정 시퀀스를 생성할 수 없습니다`;
            return;
        }
        const materialText = material ? `「${material.name}」 옵션 범위 적용` : '실제 제작에 사용한 재료를 선택하세요';
        hint.textContent = `${equip._source || base?._source || '세이브'} · ${materialText} · 시작 MJSeed=${equip.MJSeed} · ${jianwangCostText(equip, action)}`;
        return;
    }
    if (action === JIANWANG_SHATTER_90 || action === JIANWANG_SHATTER_100) {
        if (!validJianwangRedSeed(nextRedSeed)) {
            hint.textContent = `${jianwangStageName(equip)} · 세이브에 유효한 MakeRnd.RedSeeds[5707]이 없어 다음 60급 검배를 예측할 수 없습니다`;
            return;
        }
        const next = createJianwangBlankFromRedSeed(nextRedSeed);
        const actionLabel = action === JIANWANG_SHATTER_90 ? '90레벨쇄검' : '100레벨 신병 분해';
        hint.textContent = `${actionLabel} · RedSeed ${next.redSeedBefore} → ${next.redSeedAfter} · 새 60급 검배 CZSeed=${next.CZSeed} · MJSeed=${next.MJSeed} · 웹페이지에서만 모의 계산`;
        return;
    }
    if ((action === 'reforge' || action.startsWith('grow:')) && !validJianwangCZSeed(equip)) {
        hint.textContent = `${base?._source || '세이브'} · ${jianwangStageName(equip)} 표시됨，但 CZSeed 유효하지 않음，대체 시퀀스를 생성할 수 없습니다`;
        return;
    }
    if (action === 'reforge') {
        const completed = Math.max(0, Math.floor(Number(
            jianwangReforgeCounts[String(Number(equip.id))],
        ) || 0));
        const remaining = Math.max(0, JIANWANG_REFORGE_LIMIT - completed);
        if (remaining === 0) {
            hint.textContent = `${base?._source || '세이브'} · ${jianwangStageName(equip)} · 재주조 완료 ${completed}회 재주조되어 ${JIANWANG_REFORGE_LIMIT}회 상한에 도달했습니다`;
            return;
        }
        hint.textContent = `${base?._source || '세이브'} · ${jianwangStageName(equip)} · 시작 CZSeed=${equip.CZSeed} · 재주조 완료 ${completed}/${JIANWANG_REFORGE_LIMIT}회，남은 ${remaining}회 · ${jianwangCostText(equip, action)}`;
        return;
    }
    const seedText = action.startsWith('ascend:') ? `CZSeed=${equip.CZSeed}（고정 승련은 시드 변경 없음）` : `시작 CZSeed=${equip.CZSeed}`;
    hint.textContent = `${base?._source || '세이브'} · ${jianwangStageName(equip)} · ${seedText} · ${jianwangCostText(equip, action)}`;
}

function updateJianwangCycleHint() {
    const hint = document.getElementById('jianwangCycleHint');
    const button = document.getElementById('btnJianwangCyclePreview');
    const equipSelect = document.getElementById('jianwangEquipSelect');
    const routeSelect = document.getElementById('jianwangCycleRouteSelect');
    const base = findEquipByRuntimeKey(equipSelect?.value);
    const equip = base ? (getRuntimeEquip(runtimeKey(base)) || base) : null;
    const nextRedSeed = jianwangNextRedSeedForEquip(equip);
    if (!hint) return;
    const id = Number(equip?.id);
    const needsRoute = [5707, 5708, 5709].includes(id);
    const routeId = Number(routeSelect?.value);
    const routeReady = !needsRoute || JIANWANG_LEVEL_90_IDS.has(routeId);
    const startSeedReady = !needsRoute || validJianwangCZSeed(equip);
    const available = saveLoaded && !!equip && isJianwangSword(equip)
        && routeReady && startSeedReady && validJianwangRedSeed(nextRedSeed);
    if (button) button.disabled = !available;
    if (!saveLoaded) {
        hint.textContent = '세이브를 불러온 뒤 보유 장비 또는 가상 검배에서 시작해 새 검마다 전체 순환을 예측합니다';
    } else if (!equip || !isJianwangSword(equip)) {
        hint.textContent = '현재 세이브에는 검왕각 보유 장비와 첫 검을 계산할 RedSeeds[5707]이 없습니다';
    } else if (!validJianwangRedSeed(nextRedSeed)) {
        hint.textContent = '세이브유효한 값 없음:  MakeRnd.RedSeeds[5707]，진행할 수 없음: 쇄검예측';
    } else if (needsRoute && !validJianwangCZSeed(equip)) {
        hint.textContent = `${jianwangStageName(equip)}의 CZSeed가 유효하지 않아 90급까지 진행할 수 없습니다`;
    } else if (needsRoute && !routeReady) {
        hint.textContent = `${jianwangStageName(equip)}은 아직 90급이 아닙니다. 먼저 최종 90급 보검 경로를 선택하세요`;
    } else if (JIANWANG_LEVEL_100_IDS.has(id)) {
        hint.textContent = '현재100레벨신병은 신병 분해 후 첫 순환에 진입 · 이후 각 새 검은60→70→80→90→10次재주조순환';
    } else if (equip._jianwangVirtualFirst) {
        hint.textContent = '세이브의 RedSeeds[5707]에서 계산한 가상 검배입니다. 선택한 경로로 90급까지 승련하고 다음 검부터 쇄검 순환을 시작합니다';
    } else if (needsRoute) {
        hint.textContent = `${jianwangStageName(equip)}을 보존 없이 선택한 90급 경로까지 진행한 뒤 쇄검합니다. 이후 새 검마다 별도 페이지에 표시합니다`;
    } else {
        hint.textContent = '현재90레벨보검바로 쇄검 후 첫 순환에 진입 · 새 검마다 별도 페이지并예측60→90与보존하지 않은 재주조 10회';
    }
}

function emptyEquipTip(which) {
    const source = getSourceFilter(which);
    if (source === 'crafted') return '(조건에 맞는 가상 제작 장비 없음 · 출처나 검색어를 변경하세요)';
    if (source === 'equipped') return '(장착 장비 없음 · 출처를 변경하세요)';
    if (which === 'shenglian') return '（없음 90 레벨승련 가능장비）';
    if (which === 'strong') return '(촉련 가능한 무기 없음)';
    return '（없음 100 레벨정련 가능장비 · 90급은 먼저 승련하세요）';
}

function fillEquipSelects(preserveSelection = true) {
    const configs = [
        { which: 'xilian', selId: 'xilianEquipSelect', pred: canXilian },
        { which: 'strong', selId: 'strongEquipSelect', pred: canStrong },
        { which: 'shenglian', selId: 'shenglianEquipSelect', pred: canShengLian },
    ];
    for (const { which, selId, pred } of configs) {
        const sel = document.getElementById(selId);
        if (!sel) continue;
        const prev = preserveSelection ? sel.value : '';
        const list = saveEquips.filter(e => !isDummyEquipId(e.id) && pred(e) && passEquipListFilter(e, which));
        sel.innerHTML = '';
        if (!list.length) {
            sel.innerHTML = `<option value="">${emptyEquipTip(which)}</option>`;
        } else {
            for (const e of list) {
                const opt = document.createElement('option');
                opt.value = runtimeKey(e);
                opt.textContent = equipOptionLabel(e, which);
                sel.appendChild(opt);
            }
            if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
        }
    }
    fillSpecialAttachEquipSelect(preserveSelection);
    fillJianwangEquipSelect(preserveSelection);
    updateXilianHint();
    updateStrongHint();
    updateShenglianHint();
    updateJianwangHint();
    updateCraftedBagHint();
}

function updateShenglianHint() {
    const el = document.getElementById('shenglianHint');
    const box = document.getElementById('shenglianPreview');
    const sel = document.getElementById('shenglianEquipSelect');
    if (!el || !sel) return;
    const key = sel.value;
    const base = key ? saveEquips.find(e => runtimeKey(e) === key) : null;
    if (!base) {
        el.textContent = '90레벨 흰/녹/파랑/자색 장비 중 실제 100레벨 연결(equ_next)이 있는 장비만 승련할 수 있습니다.';
        if (box) {
            box.classList.add('empty');
            box.textContent = '장비를 선택하면 90→100 승련 결과를 표시합니다.';
        }
        return;
    }
    const cfg = EQUIP_DATA.equipment[String(base.id)] || {};
    const next = EQUIP_DATA.equipment[String(cfg.equ_next)] || {};
    const cost = calcShengLianCost(base);
    el.textContent = `소모 재료: ${formatCostList(cost)} (시뮬레이션이므로 실제 가방에서는 차감하지 않음)`;
    if (box) {
        box.classList.remove('empty');
        const typ = TYPE_NAMES[base.typ] || base.typ;
        const mark = base._mark ? ` · 표시「${escapeHtml(base._mark)}」` : '';
        box.innerHTML = `
            <div><strong>현재</strong>：${escapeHtml(base.name)} · ${base.need_lv}레벨 · ${COLOR_NAMES[base.color] || base.color} · ${escapeHtml(String(typ))} · 옵션${base.exts.length}${mark}</div>
            <div><strong>자동 승련 후</strong>：${escapeHtml(next.name || '?')} · ${next.lv || 100}레벨 · 表ID ${cfg.equ_next}</div>
            <div class="warn">추가옵션·특수옵션·촉련 단계·S·CZSeed·표시는 유지됩니다. 자동 승련 후 같은 화면에서 바로 정련할 수 있습니다.</div>
        `;
    }
}

function updateXilianHint() {
    const el = document.getElementById('xilianHint');
    const key = document.getElementById('xilianEquipSelect').value;
    const eq = key ? getRuntimeEquip(key) : null;
    if (!eq) {
        el.textContent = '100레벨 녹색·파란색·자색 장비만 정련할 수 있습니다. 90레벨 장비는 왼쪽에서 먼저 승련하세요.';
        return;
    }
    const marks = eq.xilian_marks || [];
    const cost = calcXilianCost(eq);
    const slots = (eq.exts || []).map((p, i) => {
        const marked = marks.includes(i + 1) ? '🔒' : '';
        return `${i + 1}:${propLabel(p.prop)}${marked}`;
    }).join(' · ');
    const main = mainPropDisplay(eq, eq.XLLevel || 0)
        .map(m => `${m.label}${m.value}`)
        .join(' · ');
    const baseEq = saveEquips.find(e => runtimeKey(e) === key);
    const userMark = baseEq?._mark ? ` · 표시「${baseEq._mark}」` : '';
    el.textContent = `CZSeed=${eq.CZSeed} · XLLevel=${eq.XLLevel} · 보존 슬롯[${marks.join(',') || '없음'}] · 다음 소모 ${formatCostList(cost.mats)} · ${main || '강기/내경 없음'} · 옵션 ${slots || '—'}${userMark}`;
}


function updateStrongFindModeUI(){
    const mode=document.getElementById('strongFindMode')?.value||'quality';
    const pct=document.getElementById('strongTargetPctGroup');
    const grade=document.getElementById('strongMinGrade')?.closest('.config-group');
    if(pct)pct.hidden=mode!=='percent';
    if(grade)grade.hidden=mode==='percent';
}

function updateStrongHint() {
    const el = document.getElementById('strongHint');
    const key = document.getElementById('strongEquipSelect').value;
    const eq = key ? getRuntimeEquip(key) : null;
    if (!eq) {
        el.textContent = '무기만 촉련 가능 · 출처에서「제작 장비만」제작 무기만 볼 수 있습니다，표시로 검색할 수 있습니다';
        return;
    }
    fillStrongTargetLevels(eq);
    const next = eq.level + 1;
    const c = strongAttemptCost(eq.need_lv || 90, eq.level);
    const stone = c ? `${STONE_NAMES[c.mat] || c.mat}×${c.num}` : '?';
    const baseEq = saveEquips.find(e => runtimeKey(e) === key);
    const userMark = baseEq?._mark ? ` · 표시「${baseEq._mark}」` : '';
    const cp=(Number(eq.lv_prop||0)/2).toFixed(1).replace(/\.0$/,''); const sp=(Number(eq.lv_prop||0)/10).toFixed(1).replace(/\.0$/,'');
    el.textContent = `S=${eq.S} · 현재 +${eq.level}/15 · 촉련도 ${cp}% · 실제 스펙 가산 ${sp}% · 다음 레벨 소모 ${stone}${userMark}`;
}

function setXilianHead() {
    setPreviewTableKind('xilian');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>보존</th><th>#</th><th>슬롯</th><th>기존→신규</th><th>배율</th><th>XLLevel</th>
    </tr>`;
}

function fillXilianPropFilter(items) {
    const sel = document.getElementById('xilianFilterProp');
    if (!sel) return;
    const prev = sel.value;
    const props = [...new Set((items || []).map(it => it.prop?.prop).filter(Boolean))].sort((a, b) => {
        return propLabel(a).localeCompare(propLabel(b), 'zh');
    });
    sel.innerHTML = '<option value="">전체</option>' + props.map(p =>
        `<option value="${escapeHtml(p)}">${escapeHtml(propLabel(p))}</option>`
    ).join('');
    if (prev && props.includes(prev)) sel.value = prev;
}

function xilianFilterMatch(it) {
    const slot = document.getElementById('xilianFilterSlot')?.value || '';
    const prop = document.getElementById('xilianFilterProp')?.value || '';
    if (slot && String(it.slot) !== slot) return false;
    if (prop && it.prop?.prop !== prop) return false;
    return true;
}

function bindXilianKeepChecks() {
    document.querySelectorAll('#previewBody input.xl-keep').forEach(cb => {
        cb.addEventListener('change', () => {
            const idx = Number(cb.dataset.idx);
            if (Number.isFinite(idx)) xilianAcceptFlags[idx] = cb.checked;
            refreshXilianPlan();
        });
    });
}

function buildXilianEntries(items) {
    const out = [];
    (items || []).forEach((it, idx) => {
        if (xilianFilterMatch(it)) out.push({ it, idx });
    });
    return out;
}

function renderXilianPage() {
    const body = document.getElementById('previewBody');
    const metaFilter = document.getElementById('xilianFilterMeta');
    if (!body) return;
    const entries = tablePager.xilianEntries || [];
    const accepts = xilianAcceptFlags;
    const pageSize = getPreviewPageSize();
    const start = (tablePager.page - 1) * pageSize;
    const slice = entries.slice(start, start + pageSize);
    if (!slice.length) {
        body.innerHTML = `<tr><td colspan="6" class="empty-row">일치하는 기록 없음</td></tr>`;
    } else {
        body.innerHTML = slice.map(({ it, idx }) => {
            const oldTxt = it.old_prop
                ? `${propLabel(it.old_prop.prop)}+${formatPropValue(it.old_prop.prop, it.old_prop.value)}`
                : '—';
            const newTxt = `${propLabel(it.prop.prop)}+${formatPropValue(it.prop.prop, it.prop.value)}`;
            const kept = !!accepts[idx];
            return `<tr class="${kept ? 'row-keep' : ''}" data-idx="${idx}">
                <td><input type="checkbox" class="xl-keep" data-idx="${idx}" ${kept ? 'checked' : ''}></td>
                <td>${it.index}</td>
                <td>槽 ${it.slot}</td>
                <td>${oldTxt} → ${newTxt}</td>
                <td>×${it.cost_mult}</td>
                <td>${it.xl_level_before}→${it.xl_level}</td>
            </tr>`;
        }).join('');
        bindXilianKeepChecks();
    }
    if (metaFilter) {
        metaFilter.textContent = `${entries.length} / ${(xilianPlanItems || []).length}개 표시`;
    }
    updatePreviewPager(entries.length);
}

function renderXilianRows(items, accepts, resetPage = false) {
    tablePager.mode = 'xilian';
    if (resetPage) tablePager.page = 1;
    tablePager.xilianEntries = buildXilianEntries(items);
    void accepts;
    renderXilianPage();
}

function sumXilianCosts(eq, items, untilIdx) {
    const end = untilIdx == null ? items.length - 1 : untilIdx;
    const total = {};
    const isArmor = eq.typ >= 5 && eq.typ <= 7;
    const matName = isArmor ? '청선익' : '곤오석';
    const price = (EQUIP_DATA.equipment[String(eq.id)]?.price) || 10000;
    const silverOnce = Math.floor(price * 1.5);
    for (let i = 0; i <= end && i < items.length; i++) {
        const mult = items[i].cost_mult;
        total[matName] = (total[matName] || 0) + 5 * mult;
        total['연금니'] = (total['연금니'] || 0) + mult;
        total['은전'] = (total['은전'] || 0) + silverOnce;
    }
    return total;
}

function formatXilianCostText(total) {
    return Object.entries(total).map(([name, n]) => {
        if (name === '은전') return `${name}${formatSilver(n)}`;
        return `${name}×${n}`;
    }).join(' · ') || '—';
}

function refreshXilianPlan() {
    const key = document.getElementById('xilianEquipSelect').value;
    const eq = getRuntimeEquip(key);
    const box = document.getElementById('xilianPlanSummary');
    if (!eq || !xilianAcceptFlags.length) {
        if (box) {
            box.classList.add('empty');
            box.innerHTML = '예측 후 보존할 결과를 체크하면 총 소모량과 최종 옵션을 확인할 수 있습니다.';
        }
        return;
    }
    const accepts = xilianAcceptFlags.slice();
    const plan = window.rkXilianPlanNative233(toWasmEquip(eq), accepts);
    if (plan.error && !plan.items?.length) {
        box.classList.remove('empty');
        box.textContent = plan.error;
        return;
    }

    xilianPlanItems = plan.items || [];

    let marks = new Set(eq.xilian_marks || []);
    let simMarks = marks.size;
    for (const it of xilianPlanItems) {
        if (it.accepted) {
            marks.add(it.slot);
            simMarks = marks.size;
        }
    }

    const total = sumXilianCosts(eq, xilianPlanItems);
    const keepN = accepts.filter(Boolean).length;
    let lastKeepIdx = -1;
    for (let i = accepts.length - 1; i >= 0; i--) {
        if (accepts[i]) {
            lastKeepIdx = i;
            break;
        }
    }
    const cutoffTotal = lastKeepIdx >= 0
        ? sumXilianCosts(eq, xilianPlanItems, lastKeepIdx)
        : null;
    const lastKeepNo = lastKeepIdx >= 0
        ? (xilianPlanItems[lastKeepIdx]?.index ?? lastKeepIdx + 1)
        : 0;

    const finalEq = plan.equip || eq;
    const xl = finalEq.XLLevel ?? finalEq.xl_level ?? 0;
    const main = mainPropDisplay(eq, xl);
    const exts = finalEq.exts || [];

    const costTxt = formatXilianCostText(total);
    const cutoffTxt = cutoffTotal ? formatXilianCostText(cutoffTotal) : '';

    const extTxt = exts.length
        ? exts.map((p, i) => {
            const mk = (finalEq.xilian_marks || []).includes(i + 1) || (finalEq.xilian_marks || []).includes(String(i + 1));
            return `${i + 1}.${propLabel(p.prop)}+${formatPropValue(p.prop, p.value)}${mk ? '🔒' : ''}`;
        }).join(' · ')
        : '—';

    const lianjinTotal = plan.total_lianjin != null ? plan.total_lianjin : (total['연금니'] || 0);
    const mainTxt = main.map(m => m.label + m.value).join(' · ') || '강기/내경 기본값 없음';
    const cutoffLine = cutoffTotal
        ? `<div><strong>마지막 보존까지 소모</strong>（제 ${lastKeepNo}회까지, 이전 포함 총 ${lastKeepIdx + 1}회 정련, 보존 ${keepN}회）：${cutoffTxt}</div>`
        : '';

    box.classList.remove('empty');
    box.innerHTML = `
        <div><strong>총 소모</strong>（전체 시퀀스 총 ${accepts.length}회정련）：${costTxt}</div>
        ${cutoffLine}
        <div>연금니합계 ${lianjinTotal} · 최종 XLLevel=${xl} · · 보존 슬롯 ${simMarks}</div>
        <div>${mainTxt}</div>
        <div class="swap-line"><strong>최종 추가옵션</strong>：${extTxt}</div>
        <div class="warn">※ 매 정련마다 재료가 소모됩니다. 보존을 체크한 결과만 해당 슬롯에 적용됩니다. 이후 소모량이 증가하며 마지막 보존 기록까지의 소모량을 집계합니다.</div>
    `;

    fillXilianPropFilter(xilianPlanItems);
    renderXilianRows(xilianPlanItems, accepts, false);
}

function renderXilianPreview(n) {
    setXilianHead();
    const body = document.getElementById('previewBody');
    const meta = document.getElementById('previewMeta');
    const key = document.getElementById('xilianEquipSelect').value;
    const eq = getRuntimeEquip(key);
    const filterBar = document.getElementById('xilianFilterBar');
    const makeFilter = document.getElementById('makeFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    if (!eq) {
        body.innerHTML = `<tr><td colspan="6" class="empty-row">장비를 선택하세요.</td></tr>`;
        if (filterBar) filterBar.hidden = true;
        hidePreviewPager();
        return;
    }
    xilianPlanEquipKey = key;
    xilianAcceptFlags = Array(n).fill(false);
    const plan = window.rkXilianPlanNative233(toWasmEquip(eq), xilianAcceptFlags);
    if (plan.error && !plan.items?.length) {
        body.innerHTML = `<tr><td colspan="6" class="empty-row">${escapeHtml(plan.error)}</td></tr>`;
        meta.textContent = '';
        if (filterBar) filterBar.hidden = true;
        hidePreviewPager();
        return;
    }
    xilianPlanItems = plan.items || [];
    meta.textContent = `총 ${xilianPlanItems.length}회 · 「보존」 체크 시 비용과 최종 옵션을 자동 계산`;
    if (filterBar) {
        filterBar.hidden = false;
        document.getElementById('xilianFilterSlot').value = '';
        fillXilianPropFilter(xilianPlanItems);
        document.getElementById('xilianFilterProp').value = '';
    }
    tablePager.page = 1;
    refreshXilianPlan();
}

function setStrongHead() {
    setPreviewTableKind('strong');
    document.getElementById('previewHead').innerHTML = `<tr>
        <th>#</th><th>단계</th><th>촉련도 / 실제 가산</th><th>소모 최소</th><th>수치 최대</th>
    </tr>`;
}

function strongMinGrade() {
    return Number(document.getElementById('strongMinGrade')?.value) || 3;
}

function fillStrongTargetLevels(eq) {
    const sel = document.getElementById('strongTargetLevel');
    if (!sel) return;
    const cur = eq?.level || 0;
    const prev = Number(sel.value) || 0;
    sel.innerHTML = '';
    for (let lv = cur + 1; lv <= 15; lv++) {
        const opt = document.createElement('option');
        opt.value = lv;
        opt.textContent = `+${lv}`;
        sel.appendChild(opt);
    }
    if (!sel.options.length) {
        sel.innerHTML = '<option value="">+15 완료</option>';
        return;
    }
    const prefer = prev > cur ? prev : Math.min(15, cur + 3);
    sel.value = String(prefer);
}

function formatCostChips(bag) {
    const chips = [];
    for (const id of [3027, 3028, 3029, 3030]) {
        const n = bag?.stones?.[id] || 0;
        if (n) chips.push(`<span class="cost-chip">${STONE_NAMES[id]}×${n}</span>`);
    }
    if (bag?.silver) chips.push(`<span class="cost-chip">은전 ${formatSilver(bag.silver)}</span>`);
    return chips.join('') || '<span class="cost-chip">—</span>';
}

function renderPathChipsHtml(accepts, names, which) {
    const total = accepts.length;
    if (!total) return '<div class="advice-path">—</div>';
    const pages = Math.max(1, Math.ceil(total / PATH_PAGE_SIZE));
    let page = pathPages[which] || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    pathPages[which] = page;
    const start = (page - 1) * PATH_PAGE_SIZE;
    const slice = accepts.slice(start, start + PATH_PAGE_SIZE);
    const path = slice.map(st => {
        const nextLv = (st.level || 0) + 1;
        return `<span class="path-chip">
            <span class="lv">+${st.level}→+${nextLv}</span>
            <span class="idx">#${st.index}</span>
            <span class="grade-${st.grade}">${names[st.grade] || ''}</span>
        </span>`;
    }).join('');
    const pager = total > PATH_PAGE_SIZE
        ? `<div class="path-pager" data-which="${which}">
            <button type="button" class="btn btn-reset path-prev" ${page <= 1 ? 'disabled' : ''}>이전</button>
            <span>제 ${page}/${pages} 페이지 · 총 ${total}회</span>
            <button type="button" class="btn btn-reset path-next" ${page >= pages ? 'disabled' : ''}>다음</button>
           </div>`
        : '';
    return `<div class="advice-path">${path}</div>${pager}`;
}

function formatPlanCard(title, plan, names, tag, which) {
    if (!plan?.ok) {
        return `<article class="advice-card fail">
            <div class="advice-card-head"><h3>${title}</h3></div>
            <div>${escapeHtml(plan?.reason || '사용 불가')}</div>
        </article>`;
    }
    const deg = plan.value / 2;
    const atk = (plan.value / 10).toFixed(1);
    const accepts = plan.steps.filter(s => s.action === '수락');
    plan._acceptSteps = accepts;
    plan._names = names;
    return `<article class="advice-card" data-plan="${which}">
        <div class="advice-card-head">
            <h3>${title}</h3>
            <span class="tag">${tag}</span>
        </div>
        <div class="advice-metrics">
            <div class="advice-metric"><span class="v">${plan.attempts}</span><span class="k">시도 횟수</span></div>
            <div class="advice-metric"><span class="v">+${deg}%</span><span class="k">촉련도</span></div>
            <div class="advice-metric"><span class="v">+${atk}%</span><span class="k">실제 스펙 가산</span></div>
        </div>
        <div class="advice-costs">${formatCostChips(plan.bag)}</div>
        <div class="advice-path-label">수락 경로（총 ${accepts.length}회 단계 상승）</div>
        <div class="advice-path-wrap">${renderPathChipsHtml(accepts, names, which)}</div>
    </article>`;
}

function bindPathPagers() {
    document.querySelectorAll('.path-pager').forEach(bar => {
        const which = bar.dataset.which;
        bar.querySelector('.path-prev')?.addEventListener('click', () => {
            pathPages[which] = (pathPages[which] || 1) - 1;
            refreshPathSection(which);
        });
        bar.querySelector('.path-next')?.addEventListener('click', () => {
            pathPages[which] = (pathPages[which] || 1) + 1;
            refreshPathSection(which);
        });
    });
}

function refreshPathSection(which) {
    if (!strongPlanCache) return;
    const plan = which === 'min' ? strongPlanCache.minCost : strongPlanCache.maxValue;
    const card = document.querySelector(`.advice-card[data-plan="${which}"]`);
    const wrap = card?.querySelector('.advice-path-wrap');
    if (!wrap || !plan?._acceptSteps) return;
    wrap.innerHTML = renderPathChipsHtml(plan._acceptSteps, plan._names || {}, which);
    bindPathPagers();
}

function highlightStrongPlan(which) {
    if (!strongPlanCache) return;
    const plan = which === 'min' ? strongPlanCache.minCost : strongPlanCache.maxValue;
    const set = plan?.ok ? plan.accepts : new Set();
    document.querySelectorAll('#previewBody tr[data-idx]').forEach(tr => {
        const idx = Number(tr.dataset.idx);
        tr.classList.toggle('row-keep', set.has(idx));
    });
}

function renderStrongPage() {
    const body = document.getElementById('previewBody');
    if (!body) return;
    const items = tablePager.strongItems || [];
    const minSet = tablePager.strongMinSet || new Set();
    const bestSet = tablePager.strongBestSet || new Set();
    const pageSize = getPreviewPageSize();
    const start = (tablePager.page - 1) * pageSize;
    const slice = items.slice(start, start + pageSize);
    if (!slice.length) {
        body.innerHTML = `<tr><td colspan="5" class="empty-row">데이터 없음</td></tr>`;
    } else {
        body.innerHTML = slice.map(it => {
            const deg = it.add_lv_prop / 2;
            return `<tr data-idx="${it.index}">
                <td>${it.index}</td>
                <td class="grade-${it.grade}"><span>${it.grade_name}</span></td>
                <td>+${deg}% / +${(it.add_lv_prop/10).toFixed(1).replace(/\.0$/,'')}%</td>
                <td class="${minSet.has(it.index) ? 'advice-yes' : 'advice-no'}">${minSet.has(it.index) ? '수락' : '—'}</td>
                <td class="${bestSet.has(it.index) ? 'advice-yes' : 'advice-no'}">${bestSet.has(it.index) ? '수락' : '—'}</td>
            </tr>`;
        }).join('');
    }
    updatePreviewPager(items.length);
}


function planStrongPercentStandalone(grades,startLevel,targetLevel,targetPct,needLv,currentUnits){
    const need=targetLevel-startLevel;
    if(need<=0)return{ok:false,reason:'이미 목표 단계에 도달했습니다.'};
    const targetUnits=Math.max(Number(currentUnits||0),Math.ceil(Number(targetPct||0)*2-1e-9));
    const targetAdd=Math.max(0,targetUnits-Number(currentUnits||0));
    const n=grades.length;
    let cur=new Map();
    cur.set(`0|0`,{level:startLevel,gain:0,score:0,bag:{stones:{},silver:0},steps:[],accepts:new Set()});
    const better=(a,b)=>!a||b.score<a.score||(b.score===a.score&&b.gain>a.gain);
    let best=null;
    for(let i=0;i<n;i++){
        const next=new Map(cur);
        for(const st of cur.values()){
            if(st.level>=targetLevel)continue;
            const c=strongAttemptCost(needLv,st.level); if(!c)continue;
            const grade=grades[i];
            const bag={stones:{...st.bag.stones,[c.mat]:(st.bag.stones[c.mat]||0)+c.num},silver:st.bag.silver+c.silver};
            const score=costScore(bag);
            // 취소: 재료/은전만 소모
            const sk={...st,score,bag,steps:st.steps.concat({index:i+1,action:'취소',level:st.level,grade,add:0})};
            const skey=`${st.level-startLevel}|${st.gain}`; if(better(next.get(skey),sk))next.set(skey,sk);
            const nextLv=st.level+1;
            const add=Math.floor([0,600,700,800,1000][grade]*c.qhcd);
            const ng=st.gain+add;
            const ac=new Set(st.accepts); ac.add(i+1);
            const ns={level:nextLv,gain:ng,score,bag,steps:st.steps.concat({index:i+1,action:'수락',level:st.level,grade,add}),accepts:ac};
            const key=`${nextLv-startLevel}|${ng}`; if(better(next.get(key),ns))next.set(key,ns);
        }
        cur=next;
        for(const st of cur.values()){
            if(st.level===targetLevel && Number(currentUnits||0)+st.gain>=targetUnits && better(best,st))best=st;
        }
        if(best && i+1>=need) break;
    }
    if(!best)return{ok:false,reason:`앞 ${n}회 안에 +${targetLevel} 및 촉련도 ${targetPct}% 이상 경로가 없습니다.`};
    return{ok:true,score:best.score,value:best.gain,bag:best.bag,steps:best.steps,accepts:best.accepts,attempts:best.steps.length,targetUnits};
}

function renderStrongPreview(resp, eq) {
    setStrongHead();
    const body = document.getElementById('previewBody');
    const meta = document.getElementById('previewMeta');
    const advice = document.getElementById('strongAdvice');
    const xlFilter = document.getElementById('xilianFilterBar');
    if (xlFilter) xlFilter.hidden = true;
    const makeFilter = document.getElementById('makeFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    if (resp.error && (!resp.items || !resp.items.length)) {
        body.innerHTML = `<tr><td colspan="5" class="empty-row">${escapeHtml(resp.error)}</td></tr>`;
        meta.textContent = '';
        if (advice) advice.innerHTML = '';
        strongPlanCache = null;
        hidePreviewPager();
        return;
    }
    const items = resp.items || [];
    const grades = items.map(i => i.grade);
    const startLevel = eq.level || 0;
    const target = Number(document.getElementById('strongTargetLevel')?.value) || Math.min(15, startLevel + 3);
    const minG = strongMinGrade();
    const names = { 1: '일반', 2: '양호', 3: '우수', 4: '완벽' };
    const findMode = document.getElementById('strongFindMode')?.value || 'quality';
    const targetPct = Number(document.getElementById('strongTargetPct')?.value) || 78;

    let plans;
    if (findMode === 'percent') {
        const p = planStrongPercentStandalone(grades, startLevel, target, targetPct, eq.need_lv || 90, eq.lv_prop || 0);
        plans = { minCost: p, maxValue: p };
    } else {
        plans = planStrongPath(grades, startLevel, target, minG, eq.need_lv || 90);
    }
    strongPlanCache = plans;
    strongPlanCache.items = items;
    pathPages = { min: 1, max: 1 };

    const perfect = items.filter(i => i.grade === 4).length;
    meta.textContent = findMode === 'percent'
        ? `시퀀스 ${items.length} · 완벽 ${perfect} · 현재 +${startLevel} → 목표 +${target} · 목표 촉련도 ${targetPct}% (실제 가산 ${(targetPct/5).toFixed(1).replace(/\.0$/,'')}%)`
        : `시퀀스 ${items.length} · 완벽 ${perfect} · 현재 +${startLevel} → 목표 +${target} · 최저 ${names[minG]}`;

    const standaloneFallback = (!plans.minCost?.ok || !plans.maxValue?.ok) ? rkClFallbackHtml252(eq,EQUIP_DATA.equipment[String(eq.id)]||{lv:eq.need_lv||90}) : '';
    advice.innerHTML = [
        formatPlanCard(findMode==='percent'?'목표 % 경로':'소모 최소', plans.minCost, names, findMode==='percent'?`촉련도 ${targetPct}% 이상`:'희귀 촉련석 소모 최소 우선', 'min'),
        formatPlanCard(findMode==='percent'?'같은 경로':'수치 최대', plans.maxValue, names, findMode==='percent'?`실제 가산 ${(targetPct/5).toFixed(1).replace(/\.0$/,'')}% 이상`:'높은 촉련도 우선', 'max'),
        standaloneFallback,
        '<div class="advice-note">※ 취소해도 연석이 소모됩니다 · 같은 결과라면 소모가 적은 단계에서 시도하세요。등급: 자색 > 청색 > 녹색 > 백색。아래 버튼을 누르면 해당 적용 결과가 강조됩니다。</div>',
    ].join('');
    bindPathPagers();

    const minSet = plans.minCost?.ok ? plans.minCost.accepts : new Set();
    const bestSet = plans.maxValue?.ok ? plans.maxValue.accepts : new Set();

    tablePager.mode = 'strong';
    tablePager.page = 1;
    tablePager.strongItems = items;
    tablePager.strongMinSet = minSet;
    tablePager.strongBestSet = bestSet;
    renderStrongPage();
}


function extractMakeRnd(data) {
    if (!data) return null;
    if (data.MakeRnd) return data.MakeRnd;
    if (Array.isArray(data) && data[0]?.MakeRnd) return data[0].MakeRnd;
    if (data.Seeds || data.LuckySeeds) return data;
    return null;
}

function loadSaveData(json) {
    // 공통 save.json 원본을 장비 지연 로딩이 직접 참조하도록 고정 저장.
    window.__EQUIP_SAVE_ROOT__ = json;
    try { DROP_SAVE_ROOT = json; } catch (_) {}
    const makeRnd = extractMakeRnd(json);
    if (!makeRnd) throw new Error('세이브에서 MakeRnd를 찾지 못했습니다');
    const state = {
        Seeds: makeRnd.Seeds || {},
        LuckySeeds: makeRnd.LuckySeeds || {},
        IDSeeds: makeRnd.IDSeeds || {},
        MakeLucky: makeRnd.MakeLucky || {},
        RedSeeds: makeRnd.RedSeeds || {},
    };
    makeRndSnapshot = JSON.parse(JSON.stringify(state));

    // 장비는 세이브 로드 시 전체 스캔하지 않는다.
    // 클릭한 캐릭터/기능에서 필요한 장비만 지연 로딩한다.
    saveEquips = saveEquips.filter(e => e && e._crafted);
    saveEquipsSnapshot = JSON.parse(JSON.stringify(saveEquips));
    equipRuntime = {};
    equipRuntimeSnapshot = {};
    jianwangRuleDetection = Object.freeze({
        rule: 'lazy', confidence: 'pending',
        reason: '검왕각 화면을 열 때 관련 장비만 확인합니다.'
    });
    jianwangRedSeed = validJianwangRedSeed(makeRnd.RedSeeds?.[String(JIANWANG_BLANK_ID)])
        ? Number(makeRnd.RedSeeds[String(JIANWANG_BLANK_ID)])
        : null;
    jianwangRedSeedSnapshot = jianwangRedSeed;
    jianwangReforgeCounts = {};
    const saveRoot = Array.isArray(json) ? json[0] : json;
    DROP_SAVE_ROOT = saveRoot;
    for (const id of JIANWANG_LEVEL_90_IDS) {
        const savedCount = findSaveScalar(saveRoot, `again_${id}`);
        jianwangReforgeCounts[String(id)] = Math.max(0, Math.floor(Number(savedCount) || 0));
    }
    for (const e of saveEquips) {
        const k = runtimeKey(e);
        const full = { ...e, ...toWasmEquip(e), xilian_marks: [...(e.xilian_marks || [])] };
        equipRuntime[k] = JSON.parse(JSON.stringify(full));
        equipRuntimeSnapshot[k] = JSON.parse(JSON.stringify(full));
    }
    refreshJianwangVirtualFirstSword();
    jianwangReforgeCountsSnapshot = { ...jianwangReforgeCounts };

    saveLoaded = true;
    clearMakeAdvanceNotice();
    resetXilianSession();
    document.getElementById('saveStatus').textContent = '불러오기 완료';
    if (typeof renderArchiveState === 'function') renderArchiveState(json);
    // UI/장비 목록은 각 기능을 실제로 열 때 지연 생성한다.
    if (typeof updateMakeHints === 'function') updateMakeHints();
    if (typeof updateJianwangCycleHint === 'function') updateJianwangCycleHint();
    if (typeof jhRenderHome === 'function') jhRenderHome();
}

async function handleSaveFile(file) {
    if (typeof _importFeedback === 'function') _importFeedback(true);
    let json;
    try {
        if (typeof decryptSaveFile === 'function') {
            const r = await decryptSaveFile(file);
            json = r.data;
            saveMeta = {
                version: r.version || '',
                platform: r.platform || '',
                columns: r.columns || null,
                row: r.row || null,
            };
            if (typeof saveShareStore === 'function') {
                saveShareStore(json, {
                    version: r.version, platform: r.platform,
                    channel: r.channel || (String(r.platform || '').toLowerCase() === 'oversea' ? '글로벌 서버' : ''),
                    format: r.format || 'json', columns: r.columns || null, row: r.row || null,
                });
            }
        } else {
            const text = await file.text();
            const raw = JSON.parse(text);
            const entry = Array.isArray(raw) ? raw[0] : raw;
            if (entry && (entry.content || entry.encrypted)) {
                json = JSON.parse(entry.content || entry.encrypted);
            } else {
                json = raw;
            }
        }
    } catch (e) {
        if (typeof _importFeedback === 'function') _importFeedback(false);
        throw new Error('세이브 분석 실패: ' + e.message);
    }
    if (typeof _importFeedback === 'function') _importFeedback(false);
    loadSaveData(json);
}

function switchTab(tab) {
    currentTab = tab;
    document.getElementById('panelMake').hidden = tab !== 'make';
    const enhance = document.getElementById('panelEnhance');
    if (enhance) enhance.hidden = tab !== 'enhance';
    document.getElementById('panelStrong').hidden = tab !== 'strong';
    const jwg = document.getElementById('panelJianwang');
    if (jwg) jwg.hidden = tab !== 'jianwang';
    const dropPanel = document.getElementById('panelDrop');
    if (dropPanel) dropPanel.hidden = tab !== 'drop';
    if (tab === 'make') {
        if (typeof fillNpcSelect === 'function' && !document.getElementById('npcSelect')?.options.length) fillNpcSelect();
        if (typeof fillPaperSelect === 'function') fillPaperSelect();
        if (typeof renderCraftedBagList === 'function') renderCraftedBagList();
    }
    if (tab === 'jianwang' && typeof jhLazyLoadJianwang === 'function') jhLazyLoadJianwang();
    if (tab === 'drop' && typeof renderDropSeeds === 'function') renderDropSeeds();
}

function doMakePreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const req = requireCurrentMakeRequest();
    if (!req) return;
    const n = Math.max(1, Math.min(PREVIEW_MAX, Number(document.getElementById('previewCount').value) || 20));
    renderMakePreview(window.rkMakePreviewNative233(req, n));
    updateMakeHints();
}

function doSpecialAttachPreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const equipKey = document.getElementById('specialAttachEquipSelect')?.value || '';
    const materialId = document.getElementById('specialAttachMaterialSelect')?.value || '';
    const equip = saveEquips.find(item => runtimeKey(item) === equipKey);
    const material = EQUIP_DATA.special[String(materialId)];
    if (!equip) { alert('특수재료를 연속 부가할 장비를 선택하세요'); return; }
    if (!material) { alert('반복 부가할 특수재료를 선택하세요'); return; }
    const count = Number(document.getElementById('specialAttachCount')?.value);
    try {
        if (!Number.isSafeInteger(count) || count < 1 || count > PREVIEW_MAX) {
            throw new RangeError(`예측 횟수는 1~${PREVIEW_MAX}의 정수여야 합니다`);
        }
        renderSpecialAttachPreview(predictSpecialAttachSequence(equip, material, count));
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        clearPreview(`연속 망정 예측 실패：${message}`);
        alert(`연속 망정 예측 실패：${message}`);
    }
}

function doMakeOnce() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const req = requireCurrentMakeRequest();
    if (!req) return;
    const r = (window.rkMakePreviewNative233(req,1).items||[])[0]||{error:"제작 RNG 없음"};
    if (r.error) { alert(r.error); return; }
    r.index = 1;
    const mark = getDefaultMakeMark();
    const crafted = addCraftedFromMakeResult(r, mark, req.select_id);
    setMakeAdvanceNotice(r, crafted, 1);
    const markTip = crafted?._mark ? ` · 표시「${crafted._mark}」` : '';
    const bagTip = crafted
        ? ` · 가상가방에 추가됨(#${crafted.only_id})${markTip}`
        : '';
    appendLog(`[제작] ${r.name} · ${COLOR_NAMES[r.color] || r.color} · ${r.pity ? '천장' : r.seed_kind}${bagTip} · S=${r.S ?? r.s ?? '?'} · CZSeed=${r.CZSeed ?? r.cz_seed ?? '?'}`);
    fillEquipSelects();
    updateMakeHints();
    doMakePreview();
}

function doMakeAdvanceTo(targetIndex, mark) {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const req = requireCurrentMakeRequest();
    if (!req) return;
    const n = Math.floor(Number(targetIndex));
    if (!(n >= 1 && n <= PREVIEW_MAX)) {
        alert(`목표 번호가 올바르지 않습니다（1–${PREVIEW_MAX}）`);
        return;
    }
    let last = null;
    for (let i = 1; i <= n; i++) {
        const r = (window.rkMakePreviewNative233(req,1).items||[])[0]||{error:"제작 RNG 없음"};
        if (r.error) {
            alert(`제 ${i}회 진행 실패：${r.error}`);
            updateMakeHints();
            return;
        }
        r.index = i;
        last = r;
    }
    const crafted = addCraftedFromMakeResult(last, mark != null ? mark : getDefaultMakeMark(), req.select_id);
    setMakeAdvanceNotice(last, crafted, n);
    const markTip = crafted?._mark ? ` · 표시「${crafted._mark}」` : '';
    appendLog(`[제작 · #${n}] ${last.name} · ${COLOR_NAMES[last.color] || last.color} · ${last.pity ? '천장' : last.seed_kind} · 가방#${crafted?.only_id || '?'}${markTip}`);
    fillEquipSelects();
    updateMakeHints();
    doMakePreview();
}

function doShengLianOnce() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const sel = document.getElementById('shenglianEquipSelect');
    const key = sel?.value;
    if (!key) { alert('승련 가능한 장비를 선택하세요.'); return; }
    const result = applyShengLian(key);
    if (result.error) { alert(result.error); return; }
    const markTip = result.equip?._mark ? ` · 표시「${result.equip._mark}」` : '';
    appendLog(`[승련] ${result.from} → ${result.to}${markTip}`);
    fillEquipSelects();
    renderCraftedBagList();
    if (sel) sel.value = '';
    updateShenglianHint();
    if (result.equip && canXilian(result.equip)) {
        const xl = document.getElementById('xilianEquipSelect');
        const src = document.getElementById('xilianSourceFilter');
        if (result.equip._crafted && src) {
            src.value = 'crafted';
            fillEquipSelects(false);
        }
        if (xl) {
            const nk = runtimeKey(result.equip);
            if ([...xl.options].some(o => o.value === nk)) xl.value = nk;
        }
        clearPreview(`승련 완료: ${result.to} · 정련 대상에 자동 연결됨`);
    } else {
        clearPreview(`승련 완료: ${result.to}`);
    }
}

function doXilianPreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const key = document.getElementById('xilianEquipSelect').value;
    const eq = getRuntimeEquip(key);
    if (!eq) { alert('장비를 선택하세요.'); return; }
    const n = Math.max(1, Math.min(XILIAN_MAX, Number(document.getElementById('xilianCount').value) || 20));
    renderXilianPreview(n);
    updateXilianHint();
}

function doStrongPreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const key = document.getElementById('strongEquipSelect').value;
    const eq = getRuntimeEquip(key);
    if (!eq) { alert('장비를 선택하세요.'); return; }
    fillStrongTargetLevels(eq);
    const n = Math.max(5, Math.min(PREVIEW_MAX, Number(document.getElementById('strongCount').value) || 60));
    renderStrongPreview(window.rkStrongPreviewNative233(toWasmEquip(eq), n), eq);
    updateStrongHint();
}

function clearPreview(msg) {
    const body = document.getElementById('previewBody');
    const meta = document.getElementById('previewMeta');
    const head = document.getElementById('previewHead');
    if (head) head.innerHTML = '';
    if (meta) meta.textContent = '';
    if (body) {
        body.innerHTML = `<tr><td class="empty-row">${escapeHtml(msg || '예측 버튼을 눌러 결과를 확인하세요.')}</td></tr>`;
    }
    const advice = document.getElementById('strongAdvice');
    if (advice) advice.innerHTML = '';
    const xlFilter = document.getElementById('xilianFilterBar');
    if (xlFilter) xlFilter.hidden = true;
    const makeFilter = document.getElementById('makeFilterBar');
    if (makeFilter) makeFilter.hidden = true;
    xilianPlanItems = [];
    tablePager.makeAllItems = [];
    tablePager.makeItems = [];
    tablePager.jianwangCyclePages = [];
    strongPlanCache = null;
    hidePreviewPager();
}

function resetAll() {
    if (makeRndSnapshot) (makeRndSnapshot=JSON.parse(JSON.stringify(makeRndSnapshot)));
    saveEquips = JSON.parse(JSON.stringify(saveEquipsSnapshot));
    equipRuntime = JSON.parse(JSON.stringify(equipRuntimeSnapshot));
    jianwangReforgeCounts = { ...jianwangReforgeCountsSnapshot };
    jianwangRedSeed = jianwangRedSeedSnapshot;
    refreshJianwangVirtualFirstSword();
    craftedSeq = 900000000;
    resetXilianSession();
    strongPlanCache = null;
    fillEquipSelects();
    renderCraftedBagList();
    clearMakeAdvanceNotice();
    clearPreview('초기화 완료. 다시 예측 버튼을 눌러주세요.');
    updateMakeHints();
    updateXilianHint();
    updateStrongHint();
    updateShenglianHint();
    updateCraftedBagHint();
    updateJianwangCycleHint();
    appendLog('— 불러온 세이브 상태로 초기화 완료 · 제작 장비 가상가방 비움 · 강화 진행상태 복원 —');
}

function doJianwangCyclePreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const equipKey = document.getElementById('jianwangEquipSelect')?.value || '';
    const base = findEquipByRuntimeKey(equipKey);
    const equip = base ? (getRuntimeEquip(equipKey) || base) : null;
    try {
        if (!equip || !isJianwangSword(equip)) {
            throw new TypeError('검왕각 보유 장비 또는 가상 검배');
        }
        const nextRedSeed = jianwangNextRedSeedForEquip(equip);
        if (!validJianwangRedSeed(nextRedSeed)) {
            throw new TypeError('세이브유효한 값 없음:  MakeRnd.RedSeeds[5707]');
        }
        const count = Number(document.getElementById('jianwangCycleCount')?.value);
        const routeId = Number(document.getElementById('jianwangCycleRouteSelect')?.value || 0);
        renderJianwangCyclePreview(predictJianwangShatterCycle(
            equip,
            nextRedSeed,
            count,
            currentJianwangRule(),
            routeId || null,
        ));
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        clearPreview(`쇄검 예측 실패：${message}`);
        alert(`쇄검 예측 실패：${message}`);
    }
}

function doJianwangPreview() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const equipKey = document.getElementById('jianwangEquipSelect')?.value || '';
    const action = document.getElementById('jianwangActionSelect')?.value || '';
    const materialId = document.getElementById('jianwangMaterialSelect')?.value || '';
    const base = findEquipByRuntimeKey(equipKey);
    const equip = base ? (getRuntimeEquip(equipKey) || base) : null;
    const material = EQUIP_DATA.special[String(materialId)];
    if (!equip || !action) {
        alert('검왕각 보유 장비 또는 가상 검배');
        return;
    }
    try {
        const count = Number(document.getElementById('jianwangCount')?.value);
        if (!Number.isSafeInteger(count) || count < 1 || count > PREVIEW_MAX) {
            throw new RangeError(`예측 횟수는 1~${PREVIEW_MAX}의 정수여야 합니다`);
        }
        if (action === 'mangjing') {
            if (!canPredictJianwangMangjing(equip)) {
                throw new TypeError('선택한 100급 장비에 유효한 망정 시드가 없거나 특수 옵션이 이미 부여되었습니다');
            }
            if (!material) throw new TypeError('실제 제작 시 사용한 특수재료를 선택하세요');
            renderJianwangPreview(predictSpecialAttachSequence(equip, material, count), 'mangjing');
            return;
        }
        if (action === JIANWANG_SHATTER_90 || action === JIANWANG_SHATTER_100) {
            renderJianwangPreview([predictJianwangShatterRebuild(equip, action, jianwangNextRedSeedForEquip(equip))], 'shatter');
            return;
        }
        const keepIndex = Number(document.getElementById('jianwangKeepSelect')?.value || 0);
        const rows = predictJianwangStateSequence(
            equip,
            action,
            count,
            keepIndex,
            Number(jianwangReforgeCounts[String(Number(equip.id))]) || 0,
        );
        renderJianwangPreview(rows, 'state');
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        clearPreview(`검왕각 보검 시퀀스 예측 실패：${message}`);
        alert(`검왕각 보검 시퀀스 예측 실패：${message}`);
    }
}

function doJianwangApplyOnce() {
    if (!saveLoaded) { alert('먼저 save.json을 불러오세요'); return; }
    const equipKey = document.getElementById('jianwangEquipSelect')?.value || '';
    const action = document.getElementById('jianwangActionSelect')?.value || '';
    const base = findEquipByRuntimeKey(equipKey);
    const equip = base ? (getRuntimeEquip(equipKey) || base) : null;
    if (!equip || !action) { alert('검왕각 보유 장비 또는 가상 검배'); return; }
    if (action === 'mangjing') { alert('망정 시퀀스는 읽기 전용이며 웹에서 망정 시드를 진행하지 않습니다'); return; }
    try {
        if (action === JIANWANG_SHATTER_90 || action === JIANWANG_SHATTER_100) {
            const result = predictJianwangShatterRebuild(equip, action, jianwangNextRedSeedForEquip(equip));
            setRuntimeEquip(equipKey, result.equip);
            jianwangRedSeed = result.redSeedAfter;
            jianwangReforgeCounts[String(result.routeId)] = 0;
            appendLog(`[검왕각·${result.shatterLabel}] ${result.fromName} → ${result.toName} · RedSeed ${result.redSeedBefore}→${result.redSeedAfter} · 新CZSeed ${result.CZSeed}`);
            fillJianwangEquipSelect(true);
            renderJianwangPreview([result], 'shatter');
            updateJianwangHint();
            updateJianwangCycleHint();
            return;
        }
        const keepIndex = Number(document.getElementById('jianwangKeepSelect')?.value || 0);
        const rows = predictJianwangStateSequence(
            equip,
            action,
            1,
            keepIndex,
            Number(jianwangReforgeCounts[String(Number(equip.id))]) || 0,
        );
        const result = rows[0];
        setRuntimeEquip(equipKey, result.equip);
        if (action === 'reforge') {
            const idKey = String(Number(equip.id));
            jianwangReforgeCounts[idKey] = (Number(jianwangReforgeCounts[idKey]) || 0) + 1;
        }
        appendLog(`[검왕각·${action === 'reforge' ? '재주조' : (action.startsWith('ascend:') ? '신병' : '성장')}] ${result.fromName} → ${result.toName} · CZSeed ${result.seedBefore}→${result.seedAfter}`);
        fillJianwangEquipSelect(true);
        renderJianwangPreview(rows, 'state');
        updateJianwangHint();
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        alert(`검왕각 보검 실행 실패：${message}`);
    }
}

async function initApp() {
    if (typeof markNavTransition === 'function') {
        document.querySelectorAll('header a[href*=".html"]').forEach(a => {
            a.addEventListener('click', () => markNavTransition());
        });
    }

    document.getElementById('directSaveFile')?.addEventListener('change', async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            loadSaveData(JSON.parse(await file.text()));
            appendLog(`[save.json] ${file.name} 불러오기 완료`);
        } catch (error) {
            alert(`save.json 불러오기 실패: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
    /* v2.64: 장비 엔진은 Roboking JS RNG를 사용. ZIP WASM 초기화 제거. */
fillNpcSelect();
    fillPaperSelect();
    renderCraftedBagList();

    document.getElementById('tabBar').addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (btn) switchTab(btn.dataset.tab);
    });

    document.getElementById('npcSelect').addEventListener('change', () => {
        const filter = document.getElementById('paperFilter');
        if (filter) filter.value = '';
        fillPaperSelect();
        clearPreview('대상이 변경되었습니다，请누르세요: 「예측시퀀스」');
    });
    document.getElementById('paperFilter')?.addEventListener('input', fillPaperSelect);
    document.getElementById('paperSelect').addEventListener('change', () => {
        fillSpecialSelect();
        updateMakeHints();
        clearPreview('대상이 변경되었습니다，请누르세요: 「예측시퀀스」');
    });
    document.getElementById('specialSelect').addEventListener('change', () => {
        updateMakeHints();
        clearPreview('재료가 변경되었습니다，请누르세요: 「예측시퀀스」');
    });
    document.getElementById('specialAttachEquipSelect')?.addEventListener('change', () => {
        fillSpecialAttachMaterialSelect(false);
        updateSpecialAttachHint();
        clearPreview('대상 장비가 변경되었습니다，请누르세요: 「예측연속 망정」');
    });
    document.getElementById('specialAttachMaterialSelect')?.addEventListener('change', () => {
        updateSpecialAttachHint();
        clearPreview('추가재료가 변경되었습니다，请누르세요: 「예측연속 망정」');
    });
    document.getElementById('btnJianwangCyclePreview')?.addEventListener('click', doJianwangCyclePreview);
    document.getElementById('jianwangCycleCount')?.addEventListener('change', () => {
        clearPreview('순환 횟수가 변경되었습니다. 쇄검을 다시 예측하세요');
    });
    document.getElementById('jianwangCycleRouteSelect')?.addEventListener('change', () => {
        updateJianwangCycleHint();
        clearPreview('90급 경로가 변경되었습니다. 쇄검을 다시 예측하세요');
    });
    document.getElementById('jianwangEquipSelect')?.addEventListener('change', () => {
        fillJianwangActionSelect(false);
        fillJianwangCycleRouteSelect(false);
        updateJianwangHint();
        updateJianwangCycleHint();
        clearPreview('검왕각 시작점이 변경되었습니다. 현재 경로 예측을 다시 실행하세요');
    });
    document.getElementById('jianwangActionSelect')?.addEventListener('change', () => {
        fillJianwangKeepSelect(false);
        fillJianwangMaterialSelect(false);
        updateJianwangControls();
        updateJianwangHint();
        clearPreview('경로가 변경되었습니다. 현재 경로 예측을 다시 실행하세요');
    });
    document.getElementById('jianwangKeepSelect')?.addEventListener('change', () => {
        updateJianwangHint();
        clearPreview('보존 슬롯이 변경되었습니다. 다시 예측하세요');
    });
    document.getElementById('jianwangMaterialSelect')?.addEventListener('change', () => {
        updateJianwangHint();
        clearPreview('제작 재료가 변경되었습니다. 보검 시퀀스를 다시 조회하세요');
    });
    document.getElementById('xilianEquipSelect').addEventListener('change', () => {
        resetXilianSession();
        updateXilianHint();
        clearPreview('장비가 변경되었습니다，请누르세요: 「예측시퀀스」');
    });
    document.getElementById('strongEquipSelect').addEventListener('change', () => {
        strongPlanCache = null;
        updateStrongHint();
        clearPreview('장비가 변경되었습니다. 추천 경로를 다시 계산하세요');
    });
    document.getElementById('shenglianEquipSelect')?.addEventListener('change', () => {
        updateShenglianHint();
    });
    const onEquipFilterChange = () => fillEquipSelects(true);
    document.getElementById('xilianSourceFilter')?.addEventListener('change', onEquipFilterChange);
    document.getElementById('strongSourceFilter')?.addEventListener('change', onEquipFilterChange);
    document.getElementById('shenglianSourceFilter')?.addEventListener('change', onEquipFilterChange);
    document.getElementById('xilianTextFilter')?.addEventListener('input', onEquipFilterChange);
    document.getElementById('strongTextFilter')?.addEventListener('input', onEquipFilterChange);
    document.getElementById('shenglianTextFilter')?.addEventListener('input', onEquipFilterChange);
    document.getElementById('specialSourceFilter')?.addEventListener('change', () => fillSpecialAttachEquipSelect(true));
    document.getElementById('specialTextFilter')?.addEventListener('input', () => fillSpecialAttachEquipSelect(true));
    document.getElementById('strongMinGrade')?.addEventListener('change', () => {
        clearPreview('조건이 변경되었습니다. 추천 경로를 다시 계산하세요');
        updateStrongHint();
    });
    document.getElementById('strongFindMode')?.addEventListener('change', () => {
        updateStrongFindModeUI();
        clearPreview('찾기 조건이 변경되었습니다. 다시 촉련 예측을 눌러주세요.');
        updateStrongHint();
    });
    document.getElementById('strongTargetPct')?.addEventListener('change', () => {
        const x=document.getElementById('strongTargetPct'); if(x)x.value=String(Math.max(0,Math.min(100,Math.round((Number(x.value)||78)*2)/2)));
        clearPreview('목표 촉련도가 변경되었습니다. 다시 촉련 예측을 눌러주세요.');
        updateStrongHint();
    });
    document.getElementById('strongTargetLevel')?.addEventListener('change', () => {
        clearPreview('목표 단계가 변경되었습니다. 추천 경로를 다시 계산하세요');
        updateStrongHint();
    });

    document.getElementById('btnPreview').addEventListener('click', doMakePreview);
    document.getElementById('btnSpecialAttachPreview')?.addEventListener('click', doSpecialAttachPreview);
    document.getElementById('btnJianwangPreview')?.addEventListener('click', doJianwangPreview);
    document.getElementById('btnJianwangApply')?.addEventListener('click', doJianwangApplyOnce);
    document.getElementById('btnMakeOnce').addEventListener('click', doMakeOnce);

    document.getElementById('previewBody')?.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-make-advance');
        if (!btn || tablePager.mode !== 'make') return;
        const idx = Number(btn.dataset.index);
        const row = btn.closest('tr');
        const mark = row?.querySelector('.make-row-mark')?.value ?? getDefaultMakeMark();
        if (!confirm(`제작을 ${idx}회 연속 진행하고 마지막 ${idx}회차 장비를 가상가방에 추가할까요?\n중간 결과는 시드만 진행되며 가방에 추가되지 않습니다.`)) return;
        doMakeAdvanceTo(idx, mark);
    });

    document.getElementById('craftedBagList')?.addEventListener('change', (e) => {
        const input = e.target.closest('.crafted-mark-input');
        if (!input) return;
        const row = input.closest('[data-only-id]');
        const onlyId = Number(row?.dataset.onlyId);
        if (onlyId) setCraftedMark(onlyId, input.value);
    });
    document.getElementById('craftedBagList')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act="remove"]');
        if (!btn) return;
        const row = btn.closest('[data-only-id]');
        const onlyId = Number(row?.dataset.onlyId);
        if (!onlyId) return;
        if (!confirm('가상가방에서 해당 제작 장비를 삭제할까요?')) return;
        removeCraftedEquip(onlyId);
    });
    document.getElementById('btnShenglianOnce')?.addEventListener('click', doShengLianOnce);
    document.getElementById('btnXilianPreview').addEventListener('click', doXilianPreview);
    updateStrongFindModeUI();
    document.getElementById('btnStrongPreview').addEventListener('click', doStrongPreview);
    document.getElementById('btnStrongShowMin')?.addEventListener('click', () => highlightStrongPlan('min'));
    document.getElementById('btnStrongShowBest')?.addEventListener('click', () => highlightStrongPlan('best'));
    document.getElementById('xilianFilterSlot')?.addEventListener('change', () => {
        if (xilianPlanItems.length) renderXilianRows(xilianPlanItems, xilianAcceptFlags, true);
    });
    document.getElementById('xilianFilterProp')?.addEventListener('change', () => {
        if (xilianPlanItems.length) renderXilianRows(xilianPlanItems, xilianAcceptFlags, true);
    });
    const onMakeFilterChange = () => {
        if ((tablePager.makeAllItems || []).length) applyMakeFilter(true);
    };
    document.getElementById('makeFilterColor')?.addEventListener('change', onMakeFilterChange);
    document.getElementById('makeFilterSeed')?.addEventListener('change', onMakeFilterChange);
    document.getElementById('makeFilterProp')?.addEventListener('change', onMakeFilterChange);
    document.getElementById('btnPreviewPrev')?.addEventListener('click', () => {
        if (tablePager.page > 1) {
            tablePager.page -= 1;
            renderCurrentPreviewPage();
        }
    });
    document.getElementById('btnPreviewNext')?.addEventListener('click', () => {
        tablePager.page += 1;
        renderCurrentPreviewPage();
    });
    document.getElementById('previewPageSize')?.addEventListener('change', () => {
        tablePager.page = 1;
        renderCurrentPreviewPage();
    });
    document.getElementById('btnLogPrev')?.addEventListener('click', () => {
        if (logPage > 1) {
            logPage -= 1;
            renderLogPage();
        }
    });
    document.getElementById('btnLogNext')?.addEventListener('click', () => {
        logPage += 1;
        renderLogPage();
    });
    document.getElementById('btnClearLog').addEventListener('click', () => {
        logLines = [];
        logPage = 1;
        renderLogPage();
    });
}

// Native shell starts initApp directly after the scoped module is ready.
setTimeout(function () { if (typeof prewarmSql === 'function') prewarmSql(); }, 200);


let DROP_SAVE_ROOT=null;
let DROP_SELECTED_KEY='';
function dropClassifyKey(key){const k=String(key||'').toLowerCase();if(k.startsWith('aidrop')||k==='mdrop'||k.includes('drop'))return'drop';if(k.startsWith('rollenemy_')||k.includes('enemy'))return'enemy';if(k.includes('battle')||k.startsWith('seed_fight')||k.includes('boss')||k.includes('muren'))return'boss';if(k==='box'||k.includes('reward')||k.includes('chest'))return'reward';return'other';}
function dropClassLabel(c){return({drop:'드랍',enemy:'몬스터 출현',boss:'보스/전투',reward:'보상/상자',other:'기타 RNG'})[c]||c;}
function dropDesc(key){const k=String(key||'');if(/^aidrop\\d+$/i.test(k))return'등급/구간별 자동 드랍 RNG';if(k==='mdrop')return'몬스터 드랍 공용 RNG';if(k.startsWith('rollenemy_'))return'지역/콘텐츠 몬스터 출현 RNG';if(k==='box')return'상자 보상 RNG';if(k.includes('reward'))return'보상 결과 RNG';if(k.includes('battle')||k.startsWith('seed_fight'))return'전투/보스 RNG';if(k.includes('muren'))return'목인/훈련 전투 RNG';return'저장된 명명 RNG seed';}
function loadedSaveRoot(){return DROP_SAVE_ROOT;}
function collectDropSeeds(){const root=loadedSaveRoot();if(!root)return[];const out=[];for(const[key,val]of Object.entries(root?.Rnds?.Sds||{})){const seed=Number(val?.S??val?.s??val);if(Number.isFinite(seed))out.push({key,seed,cat:dropClassifyKey(key),desc:dropDesc(key)});}const br=Number(root?.BattleRnd?.S);if(Number.isFinite(br))out.push({key:'BattleRnd',seed:br,cat:'boss',desc:'전역 전투 RNG'});return out.sort((a,b)=>a.cat.localeCompare(b.cat)||a.key.localeCompare(b.key));}
function renderKillTable(){const body=document.getElementById('killBody');if(!body)return;const root=loadedSaveRoot();const kill=root?.Kill||{};let rows=[];if(Array.isArray(kill))rows=kill.map((x,i)=>({id:x?.ID??x?.id??i,n:x?.Num??x?.num??x?.Count??x?.count??0}));else if(kill&&typeof kill==='object')rows=Object.entries(kill).map(([id,v])=>({id,n:Number(v?.Num??v?.num??v?.Count??v?.count??v)||0}));rows=rows.filter(x=>Number(x.n)>0).sort((a,b)=>Number(b.n)-Number(a.n));body.innerHTML=rows.length?rows.map(x=>`<tr><td>${escapeHtml(String(x.id))}</td><td>${Number(x.n).toLocaleString()}</td></tr>`).join(''):'<tr><td colspan="2" class="empty-row">처치 기록이 없습니다.</td></tr>';const m=document.getElementById('killMeta');if(m)m.textContent=`${rows.length}종`; }
function renderDropSeeds(){const body=document.getElementById('dropSeedBody');if(!body)return;const root=loadedSaveRoot();if(!root){body.innerHTML='<tr><td colspan="4" class="empty-row">save.json을 불러오세요.</td></tr>';return;}const cat=document.getElementById('dropCategory')?.value||'all',q=(document.getElementById('dropSearch')?.value||'').trim().toLowerCase();const all=collectDropSeeds(),rows=all.filter(x=>(cat==='all'||x.cat===cat)&&(!q||x.key.toLowerCase().includes(q)||String(x.seed).includes(q)||x.desc.includes(q)));body.innerHTML=rows.length?rows.map(x=>`<tr class="drop-seed-row" data-key="${escapeHtml(x.key)}" style="cursor:pointer"><td>${dropClassLabel(x.cat)}</td><td><b>${escapeHtml(x.key)}</b></td><td>${x.seed}</td><td>${escapeHtml(x.desc)}</td></tr>`).join(''):'<tr><td colspan="4" class="empty-row">조건에 맞는 RNG가 없습니다.</td></tr>';document.getElementById('dropMeta').textContent=`${rows.length}개 / 전체 ${all.length}개`;body.querySelectorAll('.drop-seed-row').forEach(tr=>tr.onclick=()=>{DROP_SELECTED_KEY=tr.dataset.key||'';document.getElementById('dropHint').textContent=`선택: ${DROP_SELECTED_KEY}`;});renderKillTable();}
function runDropPreview(){const body=document.getElementById('dropPreviewBody');if(!body)return;const all=collectDropSeeds(),item=all.find(x=>x.key===DROP_SELECTED_KEY)||all[0];if(!item){body.innerHTML='<tr><td colspan="5" class="empty-row">RNG seed가 없습니다.</td></tr>';return;}let seed=item.seed;const n=Math.max(1,Math.min(200,Number(document.getElementById('dropPreviewCount')?.value)||20)),rows=[];for(let i=1;i<=n;i++){const before=seed;const a=drawWhaleInt(seed,100);seed=a.seed;const b=drawWhaleInt(before,10000);rows.push(`<tr><td>${i}</td><td>${before}</td><td>${seed}</td><td>${a.value}</td><td>${b.value}</td></tr>`);}body.innerHTML=rows.join('');DROP_SELECTED_KEY=item.key;document.getElementById('dropPreviewMeta').textContent=`${item.key} · 시작 seed ${item.seed}`;}
function initDropEngine(){document.getElementById('dropCategory')?.addEventListener('change',renderDropSeeds);document.getElementById('dropSearch')?.addEventListener('input',renderDropSeeds);document.getElementById('btnDropRefresh')?.addEventListener('click',renderDropSeeds);document.getElementById('btnDropPreview')?.addEventListener('click',runDropPreview);document.querySelector('[data-tab="drop"]')?.addEventListener('click',()=>setTimeout(renderDropSeeds,0));}
// The legacy drop panel is not initialized in this module.


function koreanizeVisibleText(text){
  if(!text) return text;
  let out=String(text);
  const pairs=[
    ['请重新','다시 '],['请先','먼저 '],['请',''],['세이브','세이브'],['标记','표시'],['已变更','변경됨'],
    ['有效','유효한'],['失败','실패'],['连续','연속'],['下一','다음'],['路线','경로'],['记录','기록'],
    ['不推进','진행 안 함'],['保底','천장'],['基础','기본'],['副','추가'],['槽','슬롯'],['消耗','소모'],
    ['匹配','일치'],['幸运','행운'],['普通','일반'],['紫装','자색 장비'],['旧','기존'],['新','신규'],
    ['直接','즉시'],['所选','선택한'],['最高','최고'],['固定','고정'],['洗练','재부가'],['查看','보기'],
    ['起点','시작점'],['剑芯','검심'],['표시됨','표시됨'],['但','하지만'],['特殊','특수'],['시작','시작'],
    ['完美','완벽'],['目标','대상'],['结果','결과'],['次数','횟수'],['属性','옵션'],['词条','옵션'],
    ['材料','재료'],['银两','은전'],['装备','장비'],['精炼','정련'],['升炼','승련'],['淬炼','촉련'],
    ['剑王阁','검왕각'],['剑胚','검배'],['劍胚','검배'],['碎剑','쇄검'],['重铸','재주조'],['神兵','신병'],
    ['特殊材料','특수재료'],['预测','예측'],['当前','현재'],['选择','선택'],['无','없음'],['页','페이지'],
    ['共','총 '],['条','건'],['件','개'],['剑','검'],['后','후'],['前','전'],['区间','구간'],
    ['批次','회차'],['雪银','설은'],['青金石','청금석'],['绿','녹색'],['蓝','파란색'],['紫','자색'],
    ['橙','주황색'],['红','붉은색'],['白','흰색'],['攻击','공격'],['防御','방어'],['命中','명중'],
    ['气血','기혈'],['速度','속도'],['闪避','회피'],['招架','막기'],['内劲','내기'],['罡气','강기'],
    ['穿甲','관통'],['拳脚','권법'],['剑法','검법'],['刀法','도법'],['棍法','창곤'],['吸血','흡혈'],
    ['免伤','피해면역'],['反伤','피해반사'],['韧性','인성'],['随机','랜덤'],['整数','정수'],
    ['总','총'],['必须是','이어야 함'],['不能','불가'],['可以','가능'],['不','미'],['已','이미 '],
    ['第','제 '],['次','회'],['轮','회차'],['进入','진입'],['从','에서'],['到','까지'],['和','및'],['或','또는'],
  ];
  for(const [a,b] of pairs) out=out.split(a).join(b);
  out=out.replace(/[\u4e00-\u9fff]+/g,'');
  return out.replace(/\s{2,}/g,' ').trim();
}
const __origAlert=window.alert.bind(window); window.alert=(msg)=>__origAlert(koreanizeVisibleText(String(msg)));
const __mo=new MutationObserver(ms=>{for(const m of ms){for(const n of m.addedNodes){if(n.nodeType===Node.TEXT_NODE&&/[\u4e00-\u9fff]/.test(n.nodeValue||''))n.nodeValue=koreanizeVisibleText(n.nodeValue);else if(n.nodeType===Node.ELEMENT_NODE){const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode()){if(/[\u4e00-\u9fff]/.test(x.nodeValue||''))x.nodeValue=koreanizeVisibleText(x.nodeValue);}}}}});
__mo.observe(wrapper,{subtree:true,childList:true});



 window.loadSaveData=loadSaveData;
 
(() => {
  const KEEP_100_NAMES = new Set(['영호아대']);
  function allowedCraftEquip(e){
    if(!e) return false;
    const lv = Number(e.lv||e.level||0);
    const name = String(e.ko||e.name||'').trim();
    if(lv >= 1 && lv <= 80) return false;
    if(lv === 100 && !KEEP_100_NAMES.has(name)) return false;
    return true;
  }
  window.__allowedCraftEquip = allowedCraftEquip;

  const patchOnce = () => {
    try{
      if(window.EQUIP_DATA?.papers && window.EQUIP_DATA?.equipment){
        for(const [pid,p] of Object.entries(window.EQUIP_DATA.papers)){
          const eq = window.EQUIP_DATA.equipment[String(p.dz_equip)];
          if(eq && !allowedCraftEquip(eq)) delete window.EQUIP_DATA.papers[pid];
        }
      }
    }catch(e){console.warn('craft filter patch',e)}
  };
  patchOnce();
  
})();

 
(()=>{'use strict';
const R={craftSpecialId:0,ownedExpandedGroup:null,view:'find',recipes:[],draft:null,pick:null,use:[],bud:{crafts:100,mud:1000,mj:20},results:[],sel:null,detailTab:'route',owned:[],region:{lv:null,line:null,part:null,eq:null,count:100,cache:new Map(),renderToken:0},searchToken:0};
const FIND_PRESET_KEY259='nangman.equipment.find.presets.v1';
function presetStore259(){try{return window.top?.localStorage||window.localStorage}catch(_){try{return window.localStorage}catch(__){return null}}}
function loadPresets259(){try{const raw=presetStore259()?.getItem(FIND_PRESET_KEY259),a=raw?JSON.parse(raw):[];return Array.isArray(a)?a.filter(x=>x&&x.id):[]}catch(_){return []}}
function savePresets259(){try{presetStore259()?.setItem(FIND_PRESET_KEY259,JSON.stringify(R.recipes))}catch(_){}}
function cloneRecipe259(r){return clone(r||newRecipe())}
function freshDraft259(){const d=newRecipe();d.id='draft-'+Date.now()+Math.random();d.name='새 설정';return d}
function saveDraft259(){if(!R.draft)return;let d=clone(R.draft),idx=R.recipes.findIndex(x=>x.id===R.pick);if(idx<0){d.id='r'+Date.now()+Math.random();R.recipes.push(d);R.pick=d.id}else{d.id=R.recipes[idx].id;R.recipes[idx]=d}R.draft=clone(d);if(!R.use.includes(d.id))R.use.push(d.id);savePresets259();paintFind(q('#rmain'))}
const WN={ext1:'옵션 1',ext2:'옵션 2',ext3:'옵션 3',exts:'옵션 합계',region:'지역 부가',spec:'특수 부가',total:'최종 합계'};
const KO_PROP_EXACT={atk:'공격',def:'방어',hit:'명중',hp:'기혈',speed:'속도',dodge:'회피',parry:'막기',neijin:'내경',gq_base:'강기',atk_add:'공격',hit_add:'명중',def_add:'방어',hp_add:'기혈',speed_add:'속도',dodge_add:'회피',parry_add:'막기',def_ign:'관통',unarmed_add:'권법',sword_add:'검법',blade_add:'도법',stick_add:'창곤',hp_back:'기혈 회복',mp_back:'집기',mp_f:'진원',dmg_off:'피해면역',dmg_ref:'피해반사',blood:'흡혈',renxing:'인내',po_parry:'막기파기',po_dodge:'회피파기',atk_extend:'공격범위',xx_prob:'치명타 확률',xx_crit:'치명타 피해',gangqi:'강기',neij:'내경',str:'팔힘',con:'근골',dex:'신법',int:'내식'};
const SECS=['ext1','ext2','ext3','exts','region','spec','total'];
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], E=(tag,c,t)=>{const x=document.createElement(tag);if(c)x.className=c;if(t!=null)x.textContent=t;return x};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>JSON.parse(JSON.stringify(x));
const tname=t=>String((TYPE_NAMES||{})[String(t)]||t), qname=c=>String((COLOR_NAMES||{})[String(c)]||c);
const ename=e=>koEquipName(Number(e.id),e.name||String(e.id));
const cfgs=()=>Object.values(EQUIP_DATA.equipment||{}).filter(e=>!DUMMY_EQUIP_IDS.has(Number(e.id)));
const props=()=>Object.keys(KO_PROP_EXACT).sort((a,b)=>propLabel218(a).localeCompare(propLabel218(b),'ko'));
function propLabel218(k){return KO_PROP_EXACT[k]||PROP_NAMES[k]||k}
const isArmor=t=>[5,6,7].includes(Number(t));
const DROP_ONLY_CRAFT_IDS=new Set([4009,4209,4409,4609]);
const isDropOnlyCraft=id=>DROP_ONLY_CRAFT_IDS.has(Number(id));
const NOT_REAL_PAPER_IDS218=new Set([3455,3457,3459]);
const EXTRA_REAL_PAPER_IDS218=new Set([3460,3461]);
let REAL_PAPER_IDS218=null;
function realPaperIds218(){
 if(REAL_PAPER_IDS218)return REAL_PAPER_IDS218;
 const z=new Set();
 for(const n of Object.values(EQUIP_DATA.craftsman||{})){
  for(const pid of (n.pf||[]))z.add(Number(pid));
  for(const row of (n.pf_cond||[]))if(Array.isArray(row)&&row.length)z.add(Number(row[0]));
 }
 for(const pid of EXTRA_REAL_PAPER_IDS218)z.add(pid);
 REAL_PAPER_IDS218=z;return z;
}
function realPaperForEquip218(id){
 if(Number(id)===5021)return null; // 영호아대: 최초 1회 제작만, 일반 도면 제작 제외
 const all=Object.values(EQUIP_DATA.papers||{}).filter(p=>Number(p.dz_equip)===Number(id)&&!NOT_REAL_PAPER_IDS218.has(Number(p.id)));
 if(!all.length)return null;
 return all.find(p=>Number(p.min_color)===5&&Number(p.max_color)===5)
   ||all.find(p=>realPaperIds218().has(Number(p.id)))||null;
}
function actualCraftCfgs218(){
 return cfgs().filter(e=>!isDropOnlyCraft(e.id)&&!!realPaperForEquip218(e.id));
}
function craftLine218(type){return isArmor(type)?'fengzhi':'dazao'}
function craftRoutesForEquip218(id){
 const cfg=EQUIP_DATA.equipment[String(id)],paper=realPaperForEquip218(id);
 if(!cfg||!paper)return [];
 const line=craftLine218(cfg.type);
 return sortedCraftsmen().filter(n=>n.zhi===line&&(n.pf||[]).length>0).map(npc=>({npc,p:{
   selectId:paper.id,equipId:cfg.id,label:`${ename(cfg)} (${KO_PAPER_NAMES[String(paper.id)]||'도면'} · Lv${cfg.lv})`,paper,equip:cfg
 }}));
}
function recipeTier256(r){return (r?.lvs||[]).includes(100)?100:90}
function craftCfgsForRecipe256(r){
 const tier=recipeTier256(r),wanted=new Set((r.equipIds||[]).map(Number));
 let list=normalCraftCfgs().filter(e=>Number(e.lv)===90&&(!r.parts.length||r.parts.includes(Number(e.type))));
 if(tier===100)list=list.filter(e=>Number(e.equ_next)>0&&EQUIP_DATA.equipment[String(e.equ_next)]&&Number(EQUIP_DATA.equipment[String(e.equ_next)].lv)===100);
 if(wanted.size)list=list.filter(e=>wanted.has(Number(tier===100?(EQUIP_DATA.equipment[String(e.equ_next)]?.id||e.equ_next):e.id))||wanted.has(Number(e.id)));
 return list;
}
function targetCfgForRecipe256(base,r){return recipeTier256(r)===100?(EQUIP_DATA.equipment[String(base?.equ_next)]||base):base}
function allNormalPartTypes256(){return [...new Set(normalCraftCfgs().filter(e=>Number(e.lv)===90).map(e=>Number(e.type)))].sort((a,b)=>a-b)}
function equipChoicesForRecipe256(r){
 const tier=recipeTier256(r),parts=new Set((r.parts||[]).map(Number));
 const out=[];
 for(const base of normalCraftCfgs().filter(e=>Number(e.lv)===90&&(!parts.size||parts.has(Number(e.type))))){
  const t=tier===100?(EQUIP_DATA.equipment[String(base.equ_next)]||null):base;
  if(!t||Number(t.lv)!==tier)continue;
  out.push({id:Number(t.id),baseId:Number(base.id),name:ename(t),type:Number(t.type)});
 }
 const seen=new Set();return out.filter(x=>!seen.has(x.id)&&seen.add(x.id)).sort((a,b)=>a.type-b.type||a.name.localeCompare(b.name,'ko')||a.id-b.id)
}
function cfgsForRecipe(r){return craftCfgsForRecipe256(r)}
function extPropsFor(r){const z=new Set();for(const base of craftCfgsForRecipe256(r)){const e=targetCfgForRecipe256(base,r);for(const k of Object.keys(e.exts||{}))z.add(k)}return [...z]}
function regionPropsFor(r){return [...new Set(regionChoicesFor256(r).map(x=>x.prop))]}
function regionValue256(row,lv){return Array.isArray(row)?(row.length>=4?Number(row[1])+Number(row[2])*Math.floor(Number(lv||0)/10):Number(row[1])):0}
function regionChoicesFor256(r){
 const out=[],seen=new Set();
 for(const base of craftCfgsForRecipe256(r)){
  for(const rt of craftRoutesForEquip218(base.id)){
   for(const arr of [rt.npc.tx,rt.npc.tx2]){
    if(!Array.isArray(arr))continue;
    const list=Array.isArray(arr[0])?arr:[arr];
    for(const row of list){
     if(!Array.isArray(row)||typeof row[0]!=='string'||!KO_PROP_EXACT[row[0]])continue;
     const value=regionValue256(row,base.lv),npcId=Number(rt.npc.id),key=`${npcId}|${row[0]}|${value}`;
     if(seen.has(key))continue;seen.add(key);
     const place=routeDisplayName(rt),label=`${place} · ${propLabel218(row[0])} +${formatPropValue(row[0],value)}`;
     out.push({key,npcId,prop:row[0],value,label,place});
    }
   }
  }
 }
 return out.sort((a,b)=>a.place.localeCompare(b.place,'ko')||a.label.localeCompare(b.label,'ko'));
}
function specPropsFor(r){const z=new Set();for(const e of craftCfgsForRecipe256(r)){for(const m of specialMaterialsForEquip(e))for(const row of (m.prop||[])){if(Array.isArray(row)&&row[0])z.add(row[0])}}return [...z]}
function propsFor(w,r){let a;if(['ext1','ext2','ext3','exts'].includes(w))a=extPropsFor(r);else if(w==='region')a=regionPropsFor(r);else if(w==='spec')a=specPropsFor(r);else a=[...new Set([...extPropsFor(r),...regionPropsFor(r),...specPropsFor(r)])];return a.filter(k=>KO_PROP_EXACT[k]).sort((x,y)=>propLabel218(x).localeCompare(propLabel218(y),'ko'))}
const routeFor=id=>craftRoutesForEquip218(id);
function sourceHasJjsz(e){
 const vals=[e?._source,e?.source,e?._path,e?.path,e?.slot,e?.owner,e?.raw?._source,e?.raw?.source,e?.raw?.path,e?.raw?.key];
 return vals.some(v=>/jjsz/i.test(String(v||'')));
}
function routeDisplayName(rt){const p=String(rt?.npc?.place||'');return p==='주검산장'?'축검산장':(p||String(rt?.npc?.name||''))}

const rkey=e=>String(e?.only_id||`${e?._source||'e'}:${e?.id}:${e?.CZSeed||e?.S||0}`);
function newRecipe(){const parts=allNormalPartTypes256();return{id:'r'+Date.now()+Math.random(),name:'새 설정',parts:[parts[0]||1],equipIds:[],colors:[4],lvs:[90],reqs:[]}}
function shortPropName263(p){const n=String(propLabel218(p)||p);return ({'공격':'공','진원':'진원','팔힘':'팔힘','관통':'관통','내경':'내경','강기':'강기','집기':'집기'})[n]||n}
function shortReq263(x){if(!x)return'';if(x.where==='region'){const v=showThreshold(x.prop,x.min);return `${shortPropName263(x.prop)}${v}`}
 const v=showThreshold(x.prop,x.min),p=shortPropName263(x.prop);if(x.where==='exts')return `${p}합${v}`;if(x.where==='spec')return `${p}${v}+`;return `${p}${v}+`}
function recipeDisplayName256(r){const ps=[...new Set((r?.reqs||[]).map(shortReq263).filter(Boolean))];const eq=equipChoicesForRecipe256(r||{}).filter(x=>(r?.equipIds||[]).includes(x.id)).map(x=>x.name);const part=(r?.parts||[]).map(tname).join('·');return `${recipeTier256(r)}급${part?' · '+part:''}${eq.length?' · '+eq.join('·'):''}${ps.length?' · '+ps.join(' · '):''}` }
function initRecipes(){if(!R.recipes.length)R.recipes=loadPresets259();R.use=R.use.filter(id=>R.recipes.some(x=>x.id===id));if(!R.draft){if(R.recipes.length){R.pick=R.recipes[0].id;R.draft=cloneRecipe259(R.recipes[0])}else{R.pick=null;R.draft=freshDraft259()}}}
function rec(){return R.draft||null}

function isUniqueCraft(id){
 const routes=routeFor(id); if(!routes.length)return false;
 return routes.every(rt=>Number(rt.p?.paper?.min_color||0)===5&&Number(rt.p?.paper?.max_color||0)===5);
}
function normalCraftCfgs(){return actualCraftCfgs218().filter(e=>Number(e.lv)<100&&!isUniqueCraft(e.id))}
function uniqueCraftCfgs(){return cfgs().filter(e=>Number(e.lv)<100&&isUniqueCraft(e.id)&&!isDropOnlyCraft(e.id))}
function supportsOrangeMangjing360(e){const id=Number((e?.id??e?.ID) || 0);return (Number(e?.MJSeed||e?.mj_seed||0)>0||Number(e?.specials?.[0]?.S||e?.Specials?.[0]?.S||0)>0)&&(id===5021||uniqueCraftCfgs().some(c=>Number(c.id)===id))}
function ensureRngLoaded(){
 if(saveLoaded||makeRndSnapshot)return true;
 if(window.__EQUIP_SAVE_ROOT__){try{loadSaveData(window.__EQUIP_SAVE_ROOT__);return !!(saveLoaded||makeRndSnapshot)}catch(_){}}
 return false;
}
function paintUnique(m){
 const es=[...uniqueCraftCfgs().filter(e=>routeFor(e.id).length),EQUIP_DATA.equipment['5021']].filter(Boolean).sort((a,b)=>Number(b.lv)-Number(a.lv)||Number(a.type)-Number(b.type));
 m.innerHTML=`<details class="box218" open><summary>유일템</summary><div class="bbody"><div class="ownedlist">${es.map(e=>`<div class="res unique218" data-uid="${e.id}"><div class="resname">${esc(ename(e))}</div><div class="meta">${esc(tname(e.type))} · ${e.lv}급 · ${qualityHtml226(5)}</div></div>`).join('')||'<p class="note218">표시할 유일 제작 장비가 없습니다.</p>'}</div></div></details><div id="useq"></div>`;
 qa('[data-uid]',m).forEach(c=>c.onclick=()=>Number(c.dataset.uid)===5021?paintLinghuFirstCraft360(q('#useq')):paintUniqueRegionSeq(q('#useq'),Number(c.dataset.uid)));
}

function uniqueRouteRank228(rt,mat){
 const id=String(rt?.npc?.id||'');
 if(Number(mat)===3025){
   const order=['40520','40800','30682'];
   const i=order.indexOf(id); return i>=0?i:99;
 }
 if(Number(mat)===3035){
   const order=['31230','32256','35902'];
   const i=order.indexOf(id); return i>=0?i:99;
 }
 return 99;
}
function uniqueRouteLabel228(rt,mat){
 const r=uniqueRouteRank228(rt,mat);
 if(Number(mat)===3025)return ['축검산장 · 자금용로','검왕각','천도문'][r]||routeDisplayName(rt);
 if(Number(mat)===3035)return ['명월봉','새북','무쌍성'][r]||routeDisplayName(rt);
 return routeDisplayName(rt);
}
/* Roboking 현재 제작 RNG를 그대로 옮긴 유일템 지역부가 전용 경량 엔진. */
const RK_RNG_MUL228=245109059551232n,RK_RNG_INC228=48083817484545n,RK_RNG_MASK228=2147483647n,RK_RNG_LIM228=2047483645n;
const RK_PROP_ORDER228=['atk_add','hit_add','def_add','hp_add','speed_add','dodge_add','parry_add','def_ign','unarmed_add','sword_add','blade_add','stick_add','hp_back','mp_back','mp_f','dmg_off','dmg_ref','blood','renxing','po_parry','po_dodge','atk_extend','xx_prob','xx_crit'];
function rkWhale228(s,m){
 const x=BigInt.asUintN(64,(BigInt(Math.trunc(s))+BigInt(Math.trunc(m)))*RK_RNG_MUL228+RK_RNG_INC228);
 const r=(x>>17n)&RK_RNG_MASK228;
 const n=Number((r<RK_RNG_LIM228?r:r-RK_RNG_LIM228)+1n);
 return {seed:n,value:m>0?n%m+1:NaN};
}
function rkWsel228(s,w){
 const t=w.reduce((a,b)=>a+Number(b||0),0),d=rkWhale228(s,t);
 if(!(t>0))return {seed:d.seed,index:0};
 let c=0,idx=0; for(;idx<w.length;idx++){c+=Number(w[idx]||0);if(d.value<=c)break}
 return {seed:d.seed,index:Math.min(idx,w.length-1)};
}
function rkAdvanceUniqueSeed228(seed,cfg,npc,paper){
 let s=seed;
 /* 품질 추첨: 주황 고정도 한 발은 반드시 진행 */
 const slice=(npc.shouyi||[]).slice(Number(paper.min_color)-1,Number(paper.max_color));
 s=rkWsel228(s,slice.reduce((a,b)=>a+Number(b||0),0)>0?slice:[0]).seed;
 /* 기본 능력치마다 한 발. gq_base는 제외. */
 Object.keys(cfg.base||{}).forEach(k=>{if(k!=='gq_base')s=rkWhale228(s,1).seed});
 /* 주황 유일템도 고정 옵션 3개를 고르는 발은 진행하되 값은 고정이라 결과에는 쓰지 않는다. */
 const names=RK_PROP_ORDER228.filter(p=>cfg.exts&&cfg.exts[p]);
 const weights=names.map(p=>Number(cfg.exts[p][1]||0));
 for(let i=0;i<3;i++)s=rkWsel228(s,weights).seed;
 return s;
}
function rkRegionRoll228(seed,tx,lv){
 if(!tx)return {seed,got:null};
 const list=Array.isArray(tx[0])?tx:[tx];
 const w=list.map(e=>Number(e[e.length-1])||0),used=w.reduce((a,b)=>a+b,0);w.push(100-used);
 const r=rkWsel228(seed,w),e=list[r.index];
 return {seed:r.seed,got:r.index<list.length?{prop:e[0],value:e.length>=4?Number(e[1])+Number(e[2])*Math.floor(Number(lv||0)/10):Number(e[1])}:null};
}
function rkUniqueRegionSequence228(cfg,paper,npc,count){
 const st=makeRndSnapshot||extractMakeRnd(window.__EQUIP_SAVE_ROOT__)||{};
 const shared=st.Seeds?.[String(cfg.type)]?.[String(Math.floor(Number(cfg.lv)/10))];
 if(!Number.isFinite(Number(shared)))return [];
 let bucket=Number(shared),out=[];
 for(let i=0;i<count;i++){
   const seed=bucket+Number(paper.id);
   let s=rkAdvanceUniqueSeed228(seed,cfg,npc,paper),regions=[];
   for(const k of ['tx','tx2']){const z=rkRegionRoll228(s,npc[k],cfg.lv);s=z.seed;if(z.got)regions.push(z.got)}
   out.push({at:i+1,region:regions});
   bucket=rkWhale228(bucket,99999999).seed;
 }
 return out;
}
function rkUniqueSeedAfterRegion250(cfg,paper,npc,rowIndex){
 const st=makeRndSnapshot||extractMakeRnd(window.__EQUIP_SAVE_ROOT__)||{};
 const shared=st.Seeds?.[String(cfg.type)]?.[String(Math.floor(Number(cfg.lv)/10))];
 if(!Number.isFinite(Number(shared)))return 0;
 let bucket=Number(shared),idx=Math.max(0,Number(rowIndex)||0);
 for(let i=0;i<idx;i++)bucket=rkWhale228(bucket,99999999).seed;
 const seed=bucket+Number(paper.id);
 let z=rkAdvanceUniqueSeed228(seed,cfg,npc,paper);
 for(const k of ['tx','tx2'])z=rkRegionRoll228(z,npc[k],cfg.lv).seed;
 return z;
}
function rkUniqueInitialSpecial250(cfg,paper,npc,rowIndex,material){
 if(!material)return null;
 let z=rkUniqueSeedAfterRegion250(cfg,paper,npc,rowIndex);
 if(!Number.isSafeInteger(z)||z<1)return null;
 try{
   const props=specialMaterialProperties(material);
   const pd=drawWeightedIndex(z,props.map(x=>x.weight),'재료옵션'); z=pd.seed;
   const qd=drawWeightedIndex(z,[5000,500,50,5,1],'재료품질'); z=qd.seed;
   const ranges=[[85,95],[95,105],[105,115],[115,125],[125,150]],rg=ranges[qd.index];
   const fd=drawWhaleInt(z,rg[1]-rg[0]+1); z=fd.seed;
   const factor=rg[0]+fd.value-1,base=specialMaterialBaseValue(material,cfg.lv,pd.index);
   return {prop:props[pd.index].prop,value:scaleSpecialMaterialValue(base,factor),factor,quality:qd.index,seedAfter:z};
 }catch(_){return null}
}
function rkPreferredUniqueSpecial250(ctx,e,mats){
 const routeMat=Number(ctx?.routeMat||0),typ=Number(e?.typ??e?.type??0);
 let want=0;
 if(routeMat===3025)want=2021;
 else if(routeMat===3035&&typ===7)want=6884;
 else if(routeMat===3035&&(typ===5||typ===6))want=2023;
 return mats.find(x=>Number(x.id)===want)||mats[0]||null;
}
function uniquePaper229(id){
 return Object.values(EQUIP_DATA.papers||{}).find(p=>Number(p.dz_equip)===Number(id)&&Number(p.min_color)===5&&Number(p.max_color)===5)||null;
}
function uniqueRouteMat246(id,paper){
 const eid=Number(id),mat=Number(paper?.dz_mat||0);
 /* 천랑북가(90/100)는 실제 소모 재료가 풍식운철(6729)이지만 지역 제작처 규칙은 자금 유일템과 동일하다. */
 if(eid===6915||eid===6916)return 3025;
 return mat;
}
function uniqueFixedRoutes229(id,paper){
 const mat=uniqueRouteMat246(id,paper);
 const fixed=mat===3025?['40520','40800','30682']:(mat===3035?['31230','32256','35902']:null);
 if(!fixed){
   const cfg=EQUIP_DATA.equipment?.[String(id)];
   if(!cfg)return [];
   const line=isArmor(cfg.type)?'fengzhi':'dazao';
   return sortedCraftsmen().filter(npc=>npc.zhi===line&&(npc.tx||npc.tx2)).map(npc=>({
     npc,
     p:{paper,selectId:Number(paper.id),equipId:Number(id),label:paper.name||String(paper.id)}
   }));
 }
 return fixed.map(nid=>{
   const npc=EQUIP_DATA.craftsman?.[String(nid)];
   return npc?{npc,p:{paper,selectId:Number(paper.id),equipId:Number(id),label:paper.name||String(paper.id)}}:null;
 }).filter(Boolean);
}
function paintUniqueRegionSeq(h,id){
 const cfg=EQUIP_DATA.equipment[String(id)];
 if(!cfg){h.innerHTML='<p class="note218">장비 데이터를 찾지 못했습니다.</p>';return}
 if(!ensureRngLoaded()){h.innerHTML='<p class="note218 bad218">세이브 RNG를 먼저 불러오세요.</p>';return}
 const paper=uniquePaper229(id),routeMat=uniqueRouteMat246(id,paper);
 const allRoutes=paper?uniqueFixedRoutes229(id,paper):[];
 let routes=(routeMat===3025||routeMat===3035)?allRoutes.filter(rt=>uniqueRouteRank228(rt,routeMat)<99).sort((a,b)=>uniqueRouteRank228(a,routeMat)-uniqueRouteRank228(b,routeMat)):allRoutes;
 if(!paper||!routes.length){h.innerHTML='<p class="note218">이 유일템의 지정 제작처를 찾지 못했습니다.</p>';return}
 const count=50;
 /* v2.64: 지역부가 시퀀스는 v2.46에서 검증된 경량 엔진을 그대로 사용한다.
    상세 이동용 전체 제작 결과는 별도로 준비하며 지역표 계산에는 절대 사용하지 않는다. */
 const cols=routes.map(rt=>({rt,items:rkUniqueRegionSequence228(cfg,paper,rt.npc,count),detailItems:null}));
 if(cols.some(c=>!c.items.length)){h.innerHTML='<p class="note218 bad218">세이브의 제작 RNG를 읽지 못했습니다.</p>';return}
 const rows=[];
 for(let i=0;i<count;i++){
   const cells=cols.map((c,ci)=>{
     const reg=c.items[i]?.region||[];
     const regHtml=reg.length?reg.map(x=>`<span class="region-prop226">${esc(propLabel218(x.prop))} ${esc(formatPropValue(x.prop,x.value))}</span>`).join('<br>'):'—';
     return `<td><button type="button" class="unique-pick247" data-urow="${i}" data-ucol="${ci}">#${i+1}</button><div style="margin-top:5px">${regHtml}</div></td>`;
   }).join('');
   rows.push(`<tr><td class="sticky227">${i+1}</td>${cells}</tr>`);
 }
 h.innerHTML=`<details class="box218" open><summary>${esc(ename(cfg))} · 지역 부가 시퀀스</summary><div class="bbody">
 
 <div class="unique-seq-scroll227"><table class="tbl218 unique-seq-table227"><thead><tr><th class="sticky227">#</th>${cols.map(c=>`<th>${esc(uniqueRouteLabel228(c.rt,routeMat))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></div></details>`;
 h.querySelectorAll('[data-urow][data-ucol]').forEach(btn=>btn.onclick=()=>{
   const ri=Number(btn.dataset.urow),ci=Number(btn.dataset.ucol),col=cols[ci];if(!col)return;
   if(!col.detailItems){
     const req={npc_id:col.rt.npc.id,select_id:Number(paper.id),equip_id:Number(id),special_id:0,min_color:Number(paper.min_color||5),max_color:Number(paper.max_color||5)};
     try{col.detailItems=(rkMakePreviewNative233(req,count).items||[])}catch(_){col.detailItems=[]}
   }
   const z=col.detailItems[ri];if(!z)return;
   /* 상세 객체의 지역부가 표시는 클릭한 v2.46 시퀀스 값으로 맞춘다. */
   z.region=clone(col.items[ri]?.region||[]);
   const eq=virtualFromMake(z,Number(paper.id));
   if(eq)eq._make_region=clone(z.region||[]);
   showDetailTop233({equip:eq,make:z,rt:col.rt,uniqueSpecialCtx:{cfg,paper,npc:col.rt.npc,rowIndex:ri,routeMat}},'unique','route');
 });
}
function paintOwnedDetailPage(m,e){
 m.innerHTML=`<button type="button" class="back218" id="oback">← 보유 장비</button><div id="ownedDetailPage"></div>`;
 q('#oback').onclick=()=>open('owned'); paintDetail(q('#ownedDetailPage'),e);
}

function jianwangTargetIds(){return [5710,5711,5712,5713].filter(id=>EQUIP_DATA.equipment[String(id)])}
function jianwangProps(id){return Object.keys(EQUIP_DATA.equipment[String(id)]?.exts||{}).filter(p=>KO_PROP_EXACT[p]).sort((a,b)=>propLabel218(a).localeCompare(propLabel218(b),'ko'))}
function jianwangPropCount231(e,prop){return (e?.exts||[]).filter(x=>x.prop===prop).length}
function jianwangBuildSword231(red,sword,targetId){
 const made=createJianwangBlankFromRedSeed(red,sword);
 let cur=clone(made.equip);
 for(const to of [5708,5709,targetId]){
   const row=predictJianwangStateSequence(cur,`grow:${to}`,1,0,0,JIANWANG_RULE_PATCHED)[0];
   cur=clone(row.equip);
 }
 const states=[{at:0,equip:clone(cur)}];
 let stage=cur;
 for(let at=1;at<=JIANWANG_REFORGE_LIMIT;at++){
   const row=predictJianwangStateSequence(stage,'reforge',1,0,at-1,JIANWANG_RULE_PATCHED)[0];
   stage=clone(row.equip);states.push({at,equip:clone(stage)});
 }
 return {nextRed:made.redSeedAfter,states};
}
function jianwangSearch231(targetId,prop,needCount,maxSwords=300){
 if(!validJianwangRedSeed(jianwangRedSeed))throw new TypeError('세이브의 RedSeeds[5707]을 확인할 수 없습니다.');
 let red=Number(jianwangRedSeed),sol=[];
 for(let sword=1;sword<=maxSwords;sword++){
   const built=jianwangBuildSword231(red,sword,targetId);red=built.nextRed;
   for(const st of built.states)if(jianwangPropCount231(st.equip,prop)>=needCount)sol.push({sword,at:st.at,equip:st.equip});
   if(sol.length>=120)break;
 }
 return sol;
}
function jianwangStateTable231(states,prop){
 return `<div class="scroll218"><table class="tbl218"><thead><tr><th>재주조</th><th>동일 옵션 수</th><th>옵션 1</th><th>옵션 2</th><th>옵션 3</th><th>옵션 4</th></tr></thead><tbody>${states.map(st=>{const es=st.equip?.exts||[];return `<tr><td>${st.at===0?'최초 완성':st.at+'회'}</td><td>${prop?jianwangPropCount231(st.equip,prop):''}</td>${[0,1,2,3].map(i=>`<td>${es[i]?`${esc(propLabel218(es[i].prop))} ${esc(formatPropValue(es[i].prop,es[i].value))}`:''}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`;
}
function paintJianwangDetail231(sword,targetId,prop){
 const out=q('#jwdetail231');if(!out)return;
 if(!validJianwangRedSeed(jianwangRedSeed)){out.innerHTML='<p class="bad218">RedSeeds[5707]을 확인할 수 없습니다.</p>';return}
 let red=Number(jianwangRedSeed),built=null;
 for(let i=1;i<=sword;i++){built=jianwangBuildSword231(red,i,targetId);red=built.nextRed}
 out.innerHTML=`<details class="box218" open><summary>${sword}번째 검 · 전체 재주조 10회</summary><div class="bbody">${jianwangStateTable231(built.states,prop)}</div></details>`;
}
function paintJianwang(m){
 if(!ensureRngLoaded()){m.innerHTML='<div class="box218"><div class="bbody"><p class="bad218">save.json을 불러오세요.</p></div></div>';return}
 const ids=jianwangTargetIds(),first=ids[0],ps=jianwangProps(first);
 m.innerHTML=`<details class="box218" open><summary>검왕각 홍무</summary><div class="bbody"><div class="jw-target223"><div class="grp218"><div class="glab">보검</div><select class="rinput" id="jwt">${ids.map(id=>`<option value="${id}">${esc(ename(EQUIP_DATA.equipment[String(id)]))}</option>`).join('')}</select></div><div class="grp218"><div class="glab">옵션</div><select class="rinput" id="jwp">${ps.map(p=>`<option value="${p}">${esc(propLabel218(p))}</option>`).join('')}</select></div><div class="grp218"><div class="glab">동일 옵션 개수</div><div class="chips" id="jwcnt">${[2,3,4].map(n=>`<button type="button" class="chip${n===2?' on':''}" data-jwc="${n}">${n}개</button>`).join('')}</div></div><div class="grp218"><div class="glab">검색할 검</div><input class="rinput" id="jwn" type="number" min="1" max="1000" value="300"></div></div><button class="rbtn primary" id="jwgo">찾기</button><div id="jwout"></div><div id="jwdetail231"></div></div></details>`;
 let needCount=2;
 qa('[data-jwc]').forEach(b=>b.onclick=()=>{needCount=Number(b.dataset.jwc);qa('[data-jwc]').forEach(x=>x.classList.toggle('on',x===b))});
 const refreshProps=()=>{const id=Number(q('#jwt').value),sel=q('#jwp'),old=sel.value,a=jianwangProps(id);sel.innerHTML=a.map(p=>`<option value="${p}">${esc(propLabel218(p))}</option>`).join('');if(a.includes(old))sel.value=old};q('#jwt').onchange=refreshProps;
 q('#jwgo').onclick=()=>{const out=q('#jwout');q('#jwdetail231').innerHTML='';try{
   const id=Number(q('#jwt').value),prop=q('#jwp').value,n=Math.max(1,Math.min(1000,Number(q('#jwn').value)||300)),rows=jianwangSearch231(id,prop,needCount,n);
   out.innerHTML=rows.length?`<div class="scroll218"><table class="tbl218 jw-results231"><thead><tr><th>몇 번째 검</th><th>몇 번째 재주조</th><th>동일 옵션 수</th><th>전체 옵션</th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-jwr="${i}"><td>${r.sword}번째</td><td>${r.at===0?'최초 완성':r.at+'번째'}</td><td>${jianwangPropCount231(r.equip,prop)}개</td><td>${(r.equip.exts||[]).map(x=>`${esc(propLabel218(x.prop))} ${esc(formatPropValue(x.prop,x.value))}`).join(' · ')}</td></tr>`).join('')}</tbody></table></div>`:`<p class="note218">앞 ${n}개의 검에서 ${esc(propLabel218(prop))} ${needCount}개 이상이 나오는 결과를 찾지 못했습니다.</p>`;
   qa('#jwout [data-jwr]').forEach(tr=>tr.onclick=()=>{const r=rows[Number(tr.dataset.jwr)];paintJianwangDetail231(r.sword,id,prop)});
 }catch(err){out.innerHTML=`<p class="bad218">${esc(err.message||err)}</p>`}};
}
function redSwordRows(rows){return `<div class="scroll218"><table class="tbl218"><thead><tr><th>#</th><th>단계</th><th>옵션 1</th><th>옵션 2</th><th>옵션 3</th><th>옵션 4</th></tr></thead><tbody>${(rows||[]).map((r,i)=>{const es=r.exts||r.equip?.exts||[];return `<tr><td>${i+1}</td><td>${esc(r.toName||r.name||r.equip?.name||'홍무')}</td>${[0,1,2,3].map(j=>`<td>${es[j]?`${esc(propLabel218(es[j].prop))} ${esc(formatPropValue(es[j].prop,es[j].value))}`:''}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`}

function mount(){if(q('#rk218'))return;const x=E('main');x.id='rk218';x.innerHTML=`<div class="rk218-top"><div class="rk218-nav"><button data-v="find">장비 찾기</button><button data-v="auto">자동 시뮬레이션</button><button data-v="region">지역별 제작 목록</button><button data-v="unique">유일템</button><button data-v="owned">보유 장비</button><button data-v="jianwang">검왕각 홍무</button></div><div class="rsel" id="rsel"></div></div><div id="rmain"></div>`;document.body.appendChild(x);qa('#rk218 [data-v]').forEach(b=>b.onclick=()=>open(b.dataset.v));initRecipes();syncOwned();open('find')}
function syncOwned(){try{R.owned=((typeof collectEquipsFromSave==='function'&&window.__EQUIP_SAVE_ROOT__)?collectEquipsFromSave(window.__EQUIP_SAVE_ROOT__):((typeof saveEquips!=='undefined'&&saveEquips)||[]).filter(e=>!e._crafted)).filter(e=>!sourceHasJjsz(e))}catch(_){R.owned=[]}refreshSel()}
function refreshSel(){const e=R.sel?.equip||R.sel;const el=q('#rsel');if(el)el.innerHTML=e?`현재 장비: <b>${esc(e.name||ename(EQUIP_DATA.equipment[String(e.id)]||e))}</b>`:'현재 장비: <b>선택 없음</b>'}
function open(v){R.view=v;qa('.rk218-nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));const m=q('#rmain');if(v==='find')paintFind(m);else if(v==='region')paintRegion(m);else if(v==='unique')paintUnique(m);else if(v==='owned')paintOwned(m);else if(v==='jianwang')paintJianwang(m);else if(v==='auto')window.paintAutoEquip339(m)}
function chips(host,items,on,pick){host.innerHTML='';for(const it of items){if(it.sep){host.append(E('span','chip sep',''));continue}const b=E('button','chip'+(on(it.v)?' on':''),it.n);b.type='button';b.onclick=()=>pick(it.v);host.append(b)}}
function recipeSentence(r){const ids=r.parts.map(tname).join('·')||'모든 부위',eqs=equipChoicesForRecipe256(r).filter(x=>(r.equipIds||[]).includes(x.id)).map(x=>x.name).join('·'),cs=r.colors.map(qname).join('·')||'모든 품질',rs=r.reqs.map(x=>x.where==='region'?`${WN[x.where]} ${x.label||propLabel218(x.prop)}`:`${WN[x.where]} ${x.label||propLabel218(x.prop)} ${showThreshold(x.prop,x.min)} 이상`).join(' / ');return `${recipeTier256(r)}급 ${ids}${eqs?' · '+eqs:''}, ${cs}${rs?' — '+rs:''}`}
function showThreshold(p,v){return Math.abs(Number(v))<1?`${Math.round(Number(v)*10000)/100}%`:String(v)}
function normalizeMin(p,v){let n=Number(v)||0;if(n>1){const sample=sampleProp(p);if(sample>0&&sample<1)n=n/100}return n}
function sampleProp(p){for(const e of cfgs()){const z=e.exts?.[p];if(Array.isArray(z)&&typeof z[0]==='number')return Math.abs(z[0])}return 0}
function paintFind(m){initRecipes();const prevConditions=m.querySelector('.eq-find-conditions'),prevBudget=m.querySelector('.eq-find-budget');const openConditions=prevConditions?prevConditions.open:!R.results.length,openBudget=prevBudget?prevBudget.open:!R.results.length;m.innerHTML=`<details class="box218 eq-find-conditions" ${openConditions?'open':''}><summary>1. 장비 · 옵션 조건</summary><div class="bbody"><div class="recipebar" id="rlist"></div><div id="redit"></div></div></details><details class="box218 eq-find-budget" ${openBudget?'open':''}><summary>2. 검색 조건 · 소모 예산</summary><div class="bbody"><div class="grp218"><div class="glab">저장된 조건 선택</div><div class="chips" id="ruse"></div></div><div class="budget"><label><b>제작</b><input class="num218" id="bcraft" type="number" min="1" max="1000" value="${R.bud.crafts}"> 회</label><label><b>정련</b><input class="num218" id="bmud" type="number" min="0" max="2500" value="${R.bud.mud}"> 연금니 기준</label><label><b>망정</b><input class="num218" id="bmj" type="number" min="0" max="100" value="${R.bud.mj}"> 회</label></div><div class="budget">${craftSpecialSelect361(null)}</div><button class="rbtn primary" id="rgo">예산 내 최대 옵션 찾기</button><div class="search-progress264" id="rprog264" hidden><div class="bar"><i></i></div><div class="line" id="rstage264">준비</div><div class="counts"><span>제작 <b id="rpcraft264">0/0</b></span><span>정련 <b id="rpxl264">0</b></span><span>망정 <b id="rpmj264">0</b></span><span>결과 <b id="rpres264">0</b></span></div></div><div id="rmsg" class="note218"></div></div></details><div id="rresults"></div>`;paintRecipeBar();paintRecipeEditor();paintUse();q('#bcraft').onchange=e=>R.bud.crafts=Math.max(1,Math.min(1000,+e.target.value||100));q('#bmud').onchange=e=>R.bud.mud=Math.max(0,Math.min(2500,+e.target.value||0));q('#bmj').onchange=e=>R.bud.mj=Math.max(0,Math.min(100,+e.target.value||0));q('#rgo').onclick=runSearch;q('#craftSpecial361').onchange=e=>{R.craftSpecialId=Number(e.target.value)||0;R.results=[];paintResults()};refreshFindSpecial361();paintResults()}
function paintRecipeBar(){const h=q('#rlist');if(!h)return;h.innerHTML='<span class="note218">저장된 설정:</span>';for(const r of R.recipes){const b=E('button','chip'+(r.id===R.pick?' on':''),recipeDisplayName256(r));b.onclick=()=>{R.pick=r.id;R.draft=cloneRecipe259(r);paintFind(q('#rmain'))};h.append(b)}const plus=E('button','chip','새 설정');plus.onclick=()=>{R.pick=null;R.draft=freshDraft259();paintFind(q('#rmain'))};h.append(plus);const sp=E('span','spacer');h.append(sp);if(R.pick&&R.recipes.some(x=>x.id===R.pick)){const d=E('button','rbtn','삭제');d.onclick=()=>{R.recipes=R.recipes.filter(x=>x.id!==R.pick);R.use=R.use.filter(x=>x!==R.pick);savePresets259();R.pick=R.recipes[0]?.id||null;R.draft=R.pick?cloneRecipe259(R.recipes[0]):freshDraft259();paintFind(q('#rmain'))};h.append(d)}}
function paintUse(){const h=q('#ruse');if(!h)return;if(!R.recipes.length){h.innerHTML='<span class="note218">장비 · 옵션 조건에서 먼저 조건을 저장하세요.</span>';return}chips(h,R.recipes.map(r=>({v:r.id,n:recipeDisplayName256(r)})),v=>R.use.includes(v),v=>{R.use=R.use.includes(v)?R.use.filter(x=>x!==v):R.use.concat(v);paintUse();refreshFindSpecial361()})}
function paintRecipeEditor(){const h=q('#redit'),r=rec();if(!h||!r)return;h.innerHTML=`<div class="recipe-card"><div><div class="grp218"><div class="glab">조건</div><div class="sentence" id="rsentence"></div></div><div class="grp218 identity"><div><div class="glab">등급</div><div class="chips" id="rlvs"></div></div><div><div class="glab">부위</div><div class="chips" id="rparts"></div></div><div><div class="glab">장비 종류</div><div class="chips" id="requips"></div></div><div><div class="glab">품질</div><div class="chips" id="rcolors"></div></div></div></div><div><div class="grp218 eq-option-conditions"><div class="glab">옵션 조건</div><div id="rreqs"></div></div></div><button type="button" class="rbtn primary save-preset259" id="rsave259">조건 저장</button></div>`;
 chips(q('#rlvs'),[90,100].map(v=>({v,n:v+'급'})),v=>recipeTier256(r)===v,v=>{r.lvs=[v];r.equipIds=[];r.reqs=[];paintRecipeEditor()});
 const pset=allNormalPartTypes256();chips(q('#rparts'),pset.map(v=>({v,n:tname(v)})),v=>r.parts.includes(v),v=>{r.parts=r.parts.includes(v)?r.parts.filter(x=>x!==v):r.parts.concat(v);if(!r.parts.length)r.parts=[v];r.equipIds=[];r.reqs=[];paintRecipeEditor()});
 const eqChoices=equipChoicesForRecipe256(r),allEquip={v:0,n:'전체'};chips(q('#requips'),[allEquip,...eqChoices.map(x=>({v:x.id,n:x.name}))],v=>v===0?!(r.equipIds||[]).length:(r.equipIds||[]).includes(v),v=>{if(v===0)r.equipIds=[];else{const a=new Set(r.equipIds||[]);a.has(v)?a.delete(v):a.add(v);r.equipIds=[...a]}r.reqs=[];paintRecipeEditor()});
 chips(q('#rcolors'),[2,3,4].map(v=>({v,n:qname(v)})),v=>r.colors.includes(v),v=>{r.colors=r.colors.includes(v)?r.colors.filter(x=>x!==v):r.colors.concat(v);paintRecipeEditor()});paintReqs(r);q('#rsentence').textContent=recipeSentence(r);q('#rsave259').onclick=saveDraft259;refreshFindSpecial361()}
function paintReqs(r){
 const h=q('#rreqs');h.innerHTML='';
 for(const w of SECS){
  const sec=E('div','reqsec'),head=E('div','reqhead');head.append(E('span','',WN[w]));sec.append(head);
  const composer=E('div','reqrow reqcomposer257');
  if(w==='region'){
   const choices=regionChoicesFor256(r),sel=E('select','');sel.add(new Option('선택',''));
   for(const c of choices){const o=new Option(c.label,c.key);sel.add(o)}
   const val=E('input');val.type='text';val.disabled=true;val.value='';val.placeholder='지역 옵션 선택';
   sel.onchange=()=>{const c=choices.find(z=>z.key===sel.value);val.value=c?.label||''};
   const add=E('button','rbtn','＋');add.disabled=!choices.length;add.onclick=()=>{const c=choices.find(z=>z.key===sel.value);if(!c)return;r.reqs.push({where:w,prop:c.prop,min:c.value,npcId:c.npcId,label:c.label});paintRecipeEditor()};
   composer.append(sel,val,add);
  }else{
   const avail=propsFor(w,r),sel=E('select','');sel.add(new Option('선택',''));for(const p of avail)sel.add(new Option(propLabel218(p),p));
   const inp=E('input');inp.type='number';inp.step='any';inp.value='';inp.placeholder='최소값';
   const add=E('button','rbtn','＋');add.disabled=!avail.length;add.onclick=()=>{if(!sel.value)return;r.reqs.push({where:w,prop:sel.value,min:normalizeMin(sel.value,inp.value),label:propLabel218(sel.value)});paintRecipeEditor()};
   composer.append(sel,inp,add);
  }
  sec.append(composer);
  r.reqs.filter(x=>x.where===w).forEach(x=>{
   const row=E('div','reqrow active257'),name=E('div','req-current257',x.where==='region'?(x.label||propLabel218(x.prop)):`${x.label||propLabel218(x.prop)} · ${showThreshold(x.prop,x.min)} 이상`),del=E('button','rbtn','×');
   del.onclick=()=>{r.reqs=r.reqs.filter(z=>z!==x);paintRecipeEditor()};row.append(name,del);sec.append(row)
  });h.append(sec)
 }
}
function showInput(p,v){return Math.abs(Number(v))<1?Math.round(Number(v)*10000)/100:v}
function reqValue(layers,x){return Number(layers[x.where]?.[x.prop]||0)}
function addMap(a,p,v){if(!p||typeof v!=='number')return;a[p]=(a[p]||0)+v}
function layersOfResult(r){const L={ext1:{},ext2:{},ext3:{},exts:{},region:{},spec:{},total:{}};(r.exts||[]).forEach((x,i)=>{if(i<3)addMap(L['ext'+(i+1)],x.prop,x.value);addMap(L.exts,x.prop,x.value);addMap(L.total,x.prop,x.value)});(r.region||[]).forEach(x=>{addMap(L.region,x.prop,x.value);addMap(L.total,x.prop,x.value)});(r.special||[]).forEach(x=>{addMap(L.spec,x.prop,x.value);addMap(L.total,x.prop,x.value)});return L}
function routeMatchesReq256(rt,r){
 const regs=(r.reqs||[]).filter(x=>x.where==='region'&&x.npcId!=null);
 return !regs.length||regs.some(x=>Number(rt?.npc?.id)===Number(x.npcId));
}
function meets(layers,r){
 const reqs=r.reqs||[],regs=reqs.filter(x=>x.where==='region'),others=reqs.filter(x=>x.where!=='region');
 if(!others.every(x=>reqValue(layers,x)+1e-12>=Number(x.min||0)))return false;
 return !regs.length||regs.some(x=>reqValue(layers,x)+1e-12>=Number(x.min||0));
}
function score(layers,r){
 const reqs=r.reqs||[],regs=reqs.filter(x=>x.where==='region'),others=reqs.filter(x=>x.where!=='region');
 let s=0,n=0;
 for(const x of others){const need=Math.abs(Number(x.min||0))||1,got=reqValue(layers,x);s+=Math.min(1,Math.max(0,got/need));n++}
 if(regs.length){let best=0;for(const x of regs){const need=Math.abs(Number(x.min||0))||1,got=reqValue(layers,x);best=Math.max(best,Math.min(1,Math.max(0,got/need)))}s+=best;n++}
 return n?s/n:1;
}
function virtualFromMake(z,paper){const cfg=EQUIP_DATA.equipment[String(z.equip_id)]||{};return{id:Number(z.equip_id),only_id:990000000+(Number(z.index)||0),name:z.name||ename(cfg),need_lv:Number(cfg.lv||0),typ:Number(cfg.type||0),color:Number(z.color||1),level:0,lv_prop:0,S:Number(z.S??z.s??0),MJSeed:craftedMJSeedFromMakeResult(z,paper),CZSeed:Number(z.CZSeed??z.cz_seed??0),XLLevel:0,XLNumber:0,exts:(z.exts||[]).map(x=>({prop:x.prop,value:x.value})),specials:(z.special||[]).map(x=>({prop:x.prop,value:x.value})),xilian_marks:[],_make_region:clone(z.region||[]),_make_special:clone(z.special||[]),_make_index:Number(z.index||0),_make_pity:!!z.pity,_make_seed_kind:z.pity?'pity':(z.seed_kind||'normal')}}
function layersOfEquip(e){return layersOfResult({exts:e.exts||[],region:e._make_region||[],special:e.specials||e._make_special||[]})}
const RK_GRADE256=[{min:96,key:'red',label:'신기'},{min:91,key:'gold',label:'일품'},{min:81,key:'purple',label:'상급'},{min:71,key:'blue',label:'우수'},{min:51,key:'green',label:'보통'},{min:0,key:'white',label:'하급'}];
function rkRefineTheoreticalMax256(cfg,prop){const a=cfg?.exts?.[prop],base=Number(Array.isArray(a)?a[0]:0);if(!(base>0))return 0;return [1,.75,.5].reduce((sum,m)=>{const v=base*1.25*m;return sum+(base>=1?Math.floor(v):v)},0)}
function rkRefineGradeFromTotal256(cfg,prop,total){const max=rkRefineTheoreticalMax256(cfg,prop),pct=max>0?Math.min(100,Math.max(0,Number(total||0)/max*100)):0,rounded=Math.round(pct),g=RK_GRADE256.find(x=>rounded>=x.min)||RK_GRADE256[RK_GRADE256.length-1];return{...g,total:Number(total||0),max,pct,rounded}}
function rkRefineGrade256(e,prop){const cfg=EQUIP_DATA.equipment[String(e?.id)]||{},total=(e?.exts||[]).filter(x=>x.prop===prop).reduce((a,x)=>a+Number(x.value||0),0);return rkRefineGradeFromTotal256(cfg,prop,total)}
function rkGradeBadge256(e,prop){const g=rkRefineGrade256(e,prop);return g.max>0?`<span class="rk-grade256 is-${g.key}"><b>${g.label}</b><small>${g.rounded}%</small></span>`:''}
function rkGradeSummary256(e,r){const ps=[...new Set((r?.reqs||[]).filter(x=>['ext1','ext2','ext3','exts','total'].includes(x.where)).map(x=>x.prop))];return ps.map(p=>{const g=rkRefineGrade256(e,p);const total=g.total;return `<span class="rk-grade-line256"><b>${esc(propLabel218(p))} 합 ${esc(formatPropValue(p,total))}</b> ${rkGradeBadge256(e,p)}</span>`}).join('')}
function searchReqSig263(r,kind){return JSON.stringify((r?.reqs||[]).filter(x=>kind==='xl'?['ext1','ext2','ext3','exts','total'].includes(x.where):['spec','total'].includes(x.where)).map(x=>[x.where,x.prop,Number(x.min||0)]).sort())}
function searchRawScore264(layers,r){
 const reqs=r.reqs||[],regs=reqs.filter(x=>x.where==='region'),others=reqs.filter(x=>x.where!=='region');let s=0,n=0;
 for(const x of others){const need=Math.abs(Number(x.min||0))||1,got=Math.max(0,reqValue(layers,x));s+=got/need;n++}
 if(regs.length){let best=0;for(const x of regs){const need=Math.abs(Number(x.min||0))||1,b=Math.max(0,reqValue(layers,x))/need;if(b>best)best=b}s+=best;n++}
 return n?s/n:1
}
function yield264(){return new Promise(resolve=>setTimeout(resolve,0))}
function setSearchProgress264(stage,done,total,craftDone,craftTotal,xl,mj,res){
 const p=q('#rprog264');if(!p)return;p.hidden=false;const pct=total?Math.max(1,Math.min(99,Math.round(done/total*100))):1;const bar=p.querySelector('i');if(bar)bar.style.width=pct+'%';const st=q('#rstage264');if(st)st.textContent=stage||'';const a=q('#rpcraft264'),b=q('#rpxl264'),c=q('#rpmj264'),d=q('#rpres264');if(a)a.textContent=`${craftDone||0}/${craftTotal||0}`;if(b)b.textContent=String(xl||0);if(c)c.textContent=String(mj||0);if(d)d.textContent=String(res||0)
}
async function xilianTry264(e,r,cache,progress){
 if(!r.reqs.some(x=>['ext1','ext2','ext3','exts','total'].includes(x.where))||R.bud.mud<=0)return{equip:e,flags:[],items:[],mud:0,base:clone(e),lastAccept:-1,stopIndex:-1,scanned:0};
 const ck=`MAX269|${e.id}|${e.CZSeed}|${R.bud.mud}|REG:${JSON.stringify(e._make_region||[])}|${searchReqSig263(r,'xl')}`;if(cache?.has(ck))return clone(cache.get(ck));
 const budget=Math.max(0,Math.floor(Number(R.bud.mud)||0)),n=Math.min(1000,Math.max(20,budget)),base=clone(e),seq=rkXilianSequence233(toWasmEquip(base),n),BEAM=96;
 const fixedRegion=clone(base._make_region||[]),fixedSpecial=clone(base._make_special||base.specials||[]);
 const evalExts=exts=>{const z={exts,_make_region:fixedRegion,_make_special:fixedSpecial,specials:fixedSpecial};const L=layersOfEquip(z);return{score:searchRawScore264(L,r),ok:meets(L,r)}};
 const startEval=evalExts(clone(base.exts||[]));
 let beam=[{exts:clone(base.exts||[]),marks:[...(base.xilian_marks||[])].map(Number),cost:0,flags:[],score:startEval.score,ok:startEval.ok}];
 let best=beam[0];
 const better=(a,b)=>{
   if(!b)return true;
   if(!!a.ok!==!!b.ok)return !!a.ok;
   if(a.score>b.score+1e-9)return true;
   if(b.score>a.score+1e-9)return false;
   if(a.cost!==b.cost)return a.cost<b.cost;
   return a.flags.length<b.flags.length;
 };
 const sig=s=>`${s.marks.slice().sort((a,b)=>a-b).join(',')}|${s.exts.map(x=>x?`${x.prop}:${Number(x.value||0).toFixed(6)}`:'-').join('|')}`;
 for(let i=0;i<seq.length;i++){
   const x=seq[i],next=[],seen=new Map();
   for(const st of beam){
     const marks=new Set(st.marks),mult=[1,2,4,8][Math.min(3,marks.size)]||8,nc=st.cost+mult;
     if(nc>budget){if(better(st,best))best=st;continue}
     const skip={exts:st.exts,marks:st.marks,cost:nc,flags:st.flags.concat(false),score:st.score,ok:st.ok};
     const sk=sig(skip),oldS=seen.get(sk);if(!oldS||better(skip,oldS))seen.set(sk,skip);
     const ex=st.exts.map(v=>v?clone(v):v);const actual=rkXilianValue233(Number((EQUIP_DATA.equipment[String(e.id)]||{}).exts?.[x.prop]?.[0]||0),x.prop,x.pct,x.slot,rkXilianMudPct233(Number(base.XLLevel||0)+st.cost));ex[x.slot-1]={prop:x.prop,value:actual};
     const am=[...marks];if(!marks.has(Number(x.slot)))am.push(Number(x.slot));
     const ev=evalExts(ex),take={exts:ex,marks:am,cost:nc,flags:st.flags.concat(true),score:ev.score,ok:ev.ok};
     const tk=sig(take),oldT=seen.get(tk);if(!oldT||better(take,oldT))seen.set(tk,take);
     if(better(skip,best))best=skip;if(better(take,best))best=take;
   }
   if(!seen.size)break;
   next.push(...seen.values());
   next.sort((a,b)=>{
     if(a.ok!==b.ok)return a.ok?-1:1;
     const sa=a.score-(budget?0.015*a.cost/budget:0),sb=b.score-(budget?0.015*b.cost/budget:0);
     if(Math.abs(sb-sa)>1e-9)return sb-sa;
     return a.cost-b.cost;
   });
   beam=next.slice(0,BEAM);
   if(progress)progress(i+1,seq.length,best.cost,best.score);
   if((i%6)===5)await yield264();
 }
 for(const st of beam)if(better(st,best))best=st;
 /* v2.75: 같은 슬롯을 뒤에서 다시 보존해 최종 결과가 동일하다면 앞선 보존은 제거한다. */
 let finalFlags=best.flags.slice();
 let plan=rkXilianPlanNative233(base,finalFlags),targetSig=JSON.stringify((plan.equip?.exts||[]).map(x=>[x?.prop,Number(x?.value||0)]));
 let pitems=plan.items||[];
 for(let i=0;i<finalFlags.length;i++){
   if(!finalFlags[i])continue;
   const slot=Number(pitems[i]?.slot||0);if(!slot)continue;
   let later=false;for(let j=i+1;j<finalFlags.length;j++)if(finalFlags[j]&&Number(pitems[j]?.slot||0)===slot){later=true;break}
   if(!later)continue;
   const cand=finalFlags.slice();cand[i]=false;
   try{
     const cp=rkXilianPlanNative233(base,cand),sig2=JSON.stringify((cp.equip?.exts||[]).map(x=>[x?.prop,Number(x?.value||0)]));
     if(sig2===targetSig){finalFlags=cand;plan=cp;pitems=cp.items||pitems}
   }catch(_){ }
 }
 let last=finalFlags.lastIndexOf(true);
 if(last>=0)finalFlags=finalFlags.slice(0,last+1);else finalFlags=[];
 plan=rkXilianPlanNative233(base,finalFlags);const items=plan.items||[];last=finalFlags.lastIndexOf(true);const stop=last;
 let actualMud=0;for(let i=0;i<=stop&&i<items.length;i++)actualMud+=Number(items[i]?.cost_mult||1);
 const out={equip:plan.equip,flags:finalFlags,items,mud:actualMud,lastAccept:last,stopIndex:stop,base,scanned:items.length,maxScore:best.score,budget,meets:best.ok};
 cache?.set(ck,clone(out));return out
}

/* v2.75 Roboking 망정 규칙: 90급은 1회 9개, 100급은 1회 10개.
   90→100 장비는 앞 n-1회는 90급에서 시퀀스를 밀고 마지막 1회만 100급에서 마무리한다. */
function rkMjLevelInfo273(e){
 const cur=EQUIP_DATA.equipment[String(e?.id)]||{};
 let from=cur,to=cur;
 const ascFrom=Number(e?._rkAscendedFrom||0);
 if(ascFrom){
   const f=EQUIP_DATA.equipment[String(ascFrom)];
   if(f)from=f;
 }else if(Number(cur.lv||e?.need_lv||0)===90&&cur.equ_next){
   const n=EQUIP_DATA.equipment[String(cur.equ_next)];
   if(n)to=n;
 }
 if(ascFrom)to=cur;
 else if(Number(from.lv||0)===90&&from.equ_next){
   const n=EQUIP_DATA.equipment[String(from.equ_next)];
   if(n)to=n;
 }
 const fromLv=Number(from.lv||e?.need_lv||90),toLv=Number(to.lv||fromLv);
 return{from,to,fromLv,toLv,canAscend:toLv>fromLv};
}
function rkMjPerUse273(lv){return Math.max(1,Math.floor((Number(lv)||90)/10))}
function rkMjStones273(uses,e){
 uses=Math.max(0,Math.floor(Number(uses)||0));if(!uses)return 0;
 const z=rkMjLevelInfo273(e),a=rkMjPerUse273(z.fromLv),b=rkMjPerUse273(z.toLv);
 return z.canAscend?(uses-1)*a+b:uses*a;
}
function rkMjSequence273(e,mat,count){
 const n=Math.max(0,Math.floor(Number(count)||0));if(!n)return[];
 const props=specialMaterialProperties(mat);
 const saved=Array.isArray(e?.specials)&&e.specials.length?Number(e.specials[0]?.S||0):0;
 let seed=Number.isSafeInteger(saved)&&saved>0?saved:Number(e?.MJSeed||0);
 if(!Number.isSafeInteger(seed)||seed<1)return[];
 const lv=rkMjLevelInfo273(e),out=[];
 for(let index=1;index<=n;index++){
   const p=rkWsel228(seed,props.map(x=>Number(x.weight||0)));seed=p.seed;
   const q=rkWsel228(seed,[5000,500,50,5,1]);seed=q.seed;
   const rr=[[85,95],[95,105],[105,115],[115,125],[125,150]][q.index],f=rkIntBetween233(seed,rr[0],rr[1]);seed=f.seed;
   const prop=props[p.index]?.prop,pct=f.value;
   let b90=0,b100=0;
   try{b90=specialMaterialBaseValue(mat,lv.fromLv,p.index)}catch(_){}
   try{b100=specialMaterialBaseValue(mat,lv.toLv,p.index)}catch(_){b100=b90}
   const v90=b90?scaleSpecialMaterialValue(b90,pct):0,v100=b100?scaleSpecialMaterialValue(b100,pct):v90;
   const useTarget=(Number((EQUIP_DATA.equipment[String(e?.id)]||{}).lv||e?.need_lv||0)>=lv.toLv);
   out.push({index,at:index,prop,value:useTarget?v100:v90,v:v90,v90,v100,q:q.index,pct,stones:rkMjStones273(index,e),fromLv:lv.fromLv,toLv:lv.toLv,seed_after:seed});
 }
 return out
}

async function mangTry264(e,r,cache,progress){
 const needs=r.reqs.filter(x=>['spec','total'].includes(x.where));if(!needs.length||R.bud.mj<=0)return null;
 const info=rkMjLevelInfo273(e),ck=`${e.id}|${e.MJSeed}|${R.bud.mj}|REG:${JSON.stringify(e._make_region||[])}|${info.fromLv}>${info.toLv}|${searchReqSig263(r,'mj')}`;
 if(cache?.has(ck))return clone(cache.get(ck));
 let best=null,bestScore=-Infinity,matNo=0;const mats=specialMaterialsForEquip(e);
 for(const mat of mats){matNo++;let seq;try{seq=rkMjSequence273(e,mat,R.bud.mj)}catch(_){continue}
  for(let i=0;i<seq.length;i++){
   const z=seq[i],ne=clone(e);
   /* 검색의 최종 완성품은 승련 후 값으로 평가한다. 90급만 보는 장비는 90급 값을 쓴다. */
   const finalValue=(info.canAscend?z.v100:z.value);
   ne.specials=[{prop:z.prop,value:finalValue}];ne._make_special=ne.specials;
   const L=layersOfEquip(ne);
   if(meets(L,r)){
    const sc=searchRawScore264(L,r);
    if(sc>bestScore+1e-9){
     bestScore=sc;best={equip:ne,base:clone(e),mat,roll:{...z,value:finalValue},seq,attempts:z.index,stones:z.stones,score:sc,fromLv:info.fromLv,toLv:info.toLv,optimized90to100:info.canAscend}
    }
   }
   if(progress)progress(matNo,mats.length,i+1,seq.length);if((i%16)===15)await yield264()
  }
 }
 cache?.set(ck,best?clone(best):null);return best
}
function xlCostSummary263(xl){if(!xl||!xl.items?.length)return'';const end=Number.isInteger(xl.stopIndex)?xl.stopIndex:(xl.lastAccept==null?-1:xl.lastAccept);if(end<0)return'';try{return formatXilianCostText(sumXilianCosts(xl.base||xl.equip,xl.items,end))}catch(_){return xl.mud?`연금니×${xl.mud}`:''}}
function mangCostSummary263(mj){
 if(!mj)return'';
 const n=Number(mj.attempts||mj.roll?.index||0),name=mj.mat?.name||'특수재료';
 if(n<=0)return'';
 const stones=Number(mj.stones||mj.roll?.stones||rkMjStones273(n,mj.base||mj.equip||{}));
 const z=rkMjLevelInfo273(mj.base||mj.equip||{});
 const route=z.canAscend?` (${z.fromLv}급 ${Math.max(0,n-1)}회 + ${z.toLv}급 1회)`:` (${z.fromLv}급 ${n}회)`;
 /* Roboking 기준: 목표 특수재료는 마지막 장착용 1개만 계산 */
 return `특수재료「${name}」×1 · 망정×${stones}${route}`;
}
function searchAscendCost346(x){
 if(!x?.make)return'';
 try{
  const made=virtualFromMake(x.make,x.rt?.p?.selectId);
  const cfg=EQUIP_DATA.equipment[String(made.id)]||{};
  const originalLevel=Number(cfg.lv||made.need_lv||0);
  const resultLevel=Number(x?.equip?.need_lv||EQUIP_DATA.equipment[String(x?.equip?.id)]?.lv||0);
  if(originalLevel!==90||resultLevel<100||!cfg.equ_next)return'';
  return formatCostList(calcShengLianCost(made));
 }catch(_){return''}
}
function searchCostParts269(x){
 const a=[];if(x?.make?.index)a.push(`제작 ${Number(x.make.index)}회`);
 const ascend=searchAscendCost346(x);if(ascend)a.push(`승련 ${ascend}`);
 const xl=xlCostSummary263(x?.xl);if(xl)a.push(`정련 ${xl}`);
 const mj=mangCostSummary263(x?.mj);if(mj)a.push(`망정 ${mj}`);
 return a
}
function searchCostText269(x){return searchCostParts269(x).join(' · ')||'추가 소모 없음'}
async function runSearch(){
 const msg=q('#rmsg'),pg=q('#rprog264');R.results=[];R.findPage=1;paintResults();if(!ensureRngLoaded()){msg.innerHTML='<span class="bad218">세이브 RNG를 먼저 불러오세요.</span>';return}
 refreshFindSpecial361();const recipes=R.recipes.filter(r=>R.use.includes(r.id));if(!recipes.length){msg.textContent='검색 조건 · 소모 예산에서 저장된 조건을 하나 이상 선택하세요.';return}
 if(!R.craftSpecialId||!EQUIP_DATA.special?.[String(R.craftSpecialId)]){msg.textContent='최초 특수재료를 선택해야 장비 찾기가 가능합니다.';if(pg)pg.hidden=true;return}
 const token=++R.searchToken;if(pg)pg.hidden=false;msg.textContent='예산 내 최대 옵션 검색 중…';const all=[],craftCache=new Map(),xlCache=new Map(),mjCache=new Map();let work=0,craftDone=0,xlDone=0,mjDone=0;
 const jobs=[];for(const r of recipes){for(const baseCfg of craftCfgsForRecipe256(r).filter(e=>routeFor(e.id).length)){for(const rt of routeFor(baseCfg.id)){if(routeMatchesReq256(rt,r)&&craftSpecialFor361(baseCfg)===Number(R.craftSpecialId))jobs.push({r,baseCfg,rt})}}}
 if(!jobs.length){msg.textContent='선택한 특수재료를 사용할 수 있는 장비가 없습니다. 부위와 재료를 확인하세요.';if(pg)pg.hidden=true;return}
 const total=jobs.length,craftTotal=jobs.length*R.bud.crafts;setSearchProgress264('제작 준비',0,total,0,craftTotal,0,0,0);
 for(const job of jobs){if(token!==R.searchToken)return;const {r,baseCfg,rt}=job,tier=recipeTier256(r),targetCfg=targetCfgForRecipe256(baseCfg,r),ckey=`${baseCfg.id}|${rt.npc.id}|${rt.p.selectId}|${R.bud.crafts}|MAT:${craftSpecialFor361(baseCfg)}`;let resp=craftCache.get(ckey);
  if(!resp){const req={npc_id:Number(rt.npc.id),select_id:Number(rt.p.selectId),equip_id:Number(baseCfg.id),special_id:craftSpecialFor361(baseCfg),min_color:Number(rt.p.paper?.min_color||1),max_color:Number(rt.p.paper?.max_color||4)};try{resp=rkMakePreviewNative233(req,R.bud.crafts)}catch(_){work++;continue}craftCache.set(ckey,resp)}
  const items=resp.items||[];for(let zi=0;zi<items.length;zi++){if(token!==R.searchToken)return;const z=items[zi];craftDone++;if((craftDone%8)===0){setSearchProgress264(`제작 ${craftDone}/${craftTotal}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length);await yield264()}
   if(r.colors.length&&!r.colors.includes(Number(z.color)))continue;const crafted=virtualFromMake(z,rt.p.selectId);
   if(tier===90){const L=layersOfEquip(crafted);if(meets(L,r))all.push({recipe:r,cfg:targetCfg,baseCfg,rt,make:z,equip:crafted,xl:null,mj:null});continue}
   let e=rkAscendForRefine218(crafted),xl=null,mj=null;
   if(r.reqs.some(x=>['ext1','ext2','ext3','exts','total'].includes(x.where))&&R.bud.mud>0){setSearchProgress264(`정련 계산 · 제작 #${z.index}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length);xl=await xilianTry264(e,r,xlCache,(a,b)=>{xlDone++;if((a%16)===0)setSearchProgress264(`정련 ${a}/${b} · 제작 #${z.index}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length)});e=xl.equip}
   if(r.reqs.some(x=>['spec','total'].includes(x.where))&&R.bud.mj>0){setSearchProgress264(`망정 계산 · 제작 #${z.index}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length);mj=await mangTry264(e,r,mjCache,(mi,mt,a,b)=>{mjDone++;if((a%20)===0)setSearchProgress264(`망정 재료 ${mi}/${mt} · ${a}/${b}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length)});if(mj)e=mj.equip}
   if(meets(layersOfEquip(e),r))all.push({recipe:r,cfg:targetCfg,baseCfg,rt,make:z,equip:e,xl,mj,cost263:{xl:xlCostSummary263(xl),mj:mangCostSummary263(mj)},searchBudget264:{mud:R.bud.mud,mj:R.bud.mj}})
  }
  work++;setSearchProgress264(`제작 묶음 ${work}/${total}`,work,total,craftDone,craftTotal,xlDone,mjDone,all.length);await yield264()
 }
 if(token!==R.searchToken)return;
 R.results=all.sort((a,b)=>(a.make.index||0)-(b.make.index||0)||String(a.rt?.npc?.place||'').localeCompare(String(b.rt?.npc?.place||''),'ko'));const bar=pg?.querySelector('i');if(bar)bar.style.width='100%';const st=q('#rstage264');if(st)st.textContent='완료';msg.innerHTML=all.length?`<span class="good218">${all.length}개 결과 · 각 결과는 입력 예산 안에서 계산된 최대 옵션 경로입니다.</span>`:'조건을 만족하는 결과가 없습니다.';await yield264();paintResults();setTimeout(()=>{if(pg)pg.hidden=true},500)
}
function searchGroupKey258(x){
 const tier=recipeTier256(x.recipe),typ=Number(x.cfg?.type||x.equip?.typ||0),pity=!!x.make?.pity,po=Number(x.make?.pity_order||0);
 /* v2.64: 100급 천장은 같은 부위의 N번째 천장끼리 정련 시퀀스를 공유하므로 한 그룹으로 묶는다. */
 if(tier===100&&pity&&po>0)return `PITY|${typ}|${po}|${Number(x.make?.color||x.equip?.color||0)}`;
 return `${Number(x.cfg?.id||x.equip?.id||0)}|${Number(x.make?.index||0)}|${Number(x.make?.color||x.equip?.color||0)}`
}
function groupedResults258(){
 const map=new Map();
 R.results.forEach((x,i)=>{
   const k=searchGroupKey258(x);
   if(!map.has(k))map.set(k,{cfg:x.cfg,make:x.make,recipe:x.recipe,items:[],pityGroup:recipeTier256(x.recipe)===100&&!!x.make?.pity&&Number(x.make?.pity_order||0)>0,pityOrder:Number(x.make?.pity_order||0)});
   map.get(k).items.push({x,i});
 });
 return [...map.values()].sort((a,b)=>Number(a.cfg?.type||0)-Number(b.cfg?.type||0)||(a.pityOrder||999)-(b.pityOrder||999)||ename(a.cfg).localeCompare(ename(b.cfg),'ko')||Number(a.make?.index||0)-Number(b.make?.index||0));
}
function cityRegionHtml258(x,i){
 const regs=(x.equip?._make_region||x.make?.region||[]),reg=regs.length?regs.map(p=>`${esc(propLabel218(p.prop))} +${esc(formatPropValue(p.prop,p.value))}`).join(' · '):'지역부가 없음';
 const city=routeDisplayName(x.rt),npc=String(x.rt?.npc?.name||'');
 return `<button class="city-result258" data-ri="${i}"><b>${esc(city)}</b>${npc&&npc!==city?` <span class="meta">· ${esc(npc)}</span>`:''}<span class="region-prop226">${reg}</span></button>`
}
function pityVariantHtml260(it){
 const x=it.x,z=x.make,opts=(x.equip?.exts||[]).map((p,j)=>`<span class="tag normal-prop226">${j+1}. ${esc(propLabel218(p.prop))} +${esc(formatPropValue(p.prop,p.value))}</span>`).join('')||'추가 옵션 없음';
 const grades=x.xl?rkGradeSummary256(x.equip,x.recipe):'';const cost=searchCostText269(x);
 const cities=[it].concat([]).map(q=>cityRegionHtml258(q.x,q.i)).join('');
 return `<div class="pity-variant260"><div class="reshead"><div class="resname">${esc(ename(x.cfg))}</div><span class="tag">제작 #${z.index}</span></div>${grades?`<div class="rk-grade-row256">${grades}</div>`:''}<div class="meta"><b>최종 완성 옵션</b></div><div class="props">${opts}</div><div class="meta search-cost263"><b>실제 소모</b> ${esc(cost)}</div><div class="city-list258">${cities}</div></div>`;
}
function groupResultHtml258(g){
 const first=g.items[0].x,z=g.make,tier=recipeTier256(first.recipe);
 if(g.pityGroup){
   /* 같은 장비/도시 중복은 다시 합쳐 실제 아이템 변형만 보여준다. */
   const byVariant=new Map();
   for(const it of g.items){const k=`${Number(it.x.cfg?.id||0)}|${Number(it.x.make?.index||0)}|${routeDisplayName(it.x.rt)}`;if(!byVariant.has(k))byVariant.set(k,it)}
   const vars=[...byVariant.values()].sort((a,b)=>ename(a.x.cfg).localeCompare(ename(b.x.cfg),'ko')||Number(a.x.make?.index||0)-Number(b.x.make?.index||0)||routeDisplayName(a.x.rt).localeCompare(routeDisplayName(b.x.rt),'ko'));
   return `<div class="res group-result258 pity-group260"><div class="reshead"><div class="resname">${esc(tname(first.cfg?.type||first.equip?.typ))} · ${g.pityOrder}천장</div><span class="pity-badge239">천장</span></div><div class="meta">동일 천장 그룹 · 정련 시퀀스 공통 · ${vars.length}개 제작 결과</div><div class="pity-variants260">${vars.map(pityVariantHtml260).join('')}</div></div>`;
 }
 const grades=(tier===100&&first.xl)?rkGradeSummary256(first.equip,first.recipe):'';
 const normal=propsHtml(first.equip);const cost=searchCostText269(first);
 return `<div class="res group-result258"><div class="reshead"><div class="resname">${esc(ename(g.cfg))}</div><span class="tag">제작 #${z.index}</span></div><div class="meta">${g.cfg.lv}급 ${esc(tname(g.cfg.type))} · ${qualityHtml226(z.color)}${z.pity?' <span class="pity-badge239">천장</span>':''}</div>${grades?`<div class="rk-grade-row256">${grades}</div>`:''}<div class="meta"><b>최종 완성 옵션</b></div><div class="props">${normal}</div><div class="meta search-cost263"><b>실제 소모</b> ${esc(cost)}</div><div class="city-list258">${g.items.sort((a,b)=>routeDisplayName(a.x.rt).localeCompare(routeDisplayName(b.x.rt),'ko')).map(it=>cityRegionHtml258(it.x,it.i)).join('')}</div></div>`
}
function paintResults(){const h=q('#rresults');if(!h)return;if(!R.results.length){h.innerHTML='';return}const groups=groupedResults258();h.innerHTML=`<details class="box218" open><summary>검색 결과 · ${groups.length}개 그룹</summary><div class="bbody results">${groups.map(groupResultHtml258).join('')}</div></details><div id="rdetail"></div>`;qa('[data-ri]',h).forEach(x=>x.onclick=()=>{const z=R.results[+x.dataset.ri];R.sel=z;refreshSel();qa('[data-ri]',h).forEach(y=>y.classList.toggle('on',y===x));x.classList.add('on');paintDetail(q('#rdetail'),z)})}
function searchCraftMaterial275(o){
 const n=Math.max(0,Number(o?.make?.index||0)),p=o?.rt?.p?.paper||null,mid=Number(p?.dz_mat||0);
 if(!n||![3025,3035].includes(mid))return'';
 const per=Math.max(0,Number(p?.dz_num||0)),name=EQUIP_DATA.itemNames[String(mid)]||(mid===3025?'자금':'오루');
 return per?`${name}×${per*n}`:'';
}
function searchPathText275(o){
 const parts=[];
 if(o?.xl){const f=o.xl.flags||[],it=o.xl.items||[],ks=[];for(let i=0;i<f.length;i++)if(f[i])ks.push(`#${it[i]?.index||i+1} ${it[i]?.slot?it[i].slot+'번 슬롯':''}`.trim());parts.push(`정련 ${ks.length?ks.join(' → '):'보존 없음'}`)}
 if(o?.mj)parts.push(`망정 ${o.mj.mat?.name||'특수재료'} #${Number(o.mj.roll?.index||o.mj.attempts||0)}`);
 if(!parts.length&&o?.make?.index)parts.push(`제작 #${Number(o.make.index)}`);
 return parts.join(' · ')||'검색 결과';
}
function searchActualCost275(o){
 const a=[],craft=searchCraftMaterial275(o),ascend=searchAscendCost346(o),xl=xlCostSummary263(o?.xl),mj=mangCostSummary263(o?.mj);
 if(craft)a.push('제작 '+craft);if(ascend)a.push('승련 '+ascend);if(xl)a.push('정련 '+xl);if(mj)a.push('망정 '+mj);
 return a.join(' · ')||'추가 소모 없음';
}
function searchCardSide275(o){
 return `<aside class="search-result-side275"><div class="side-title275">검색 결과 경로</div><div class="side-text275">${esc(searchPathText275(o))}</div><div class="side-cost275"><div class="side-title275">실제 소모</div><div class="side-text275">${esc(searchActualCost275(o))}</div></div></aside>`;
}
function resultHtml(x,i){const z=x.make,tier=recipeTier256(x.recipe),grades=(tier===100&&x.xl)?rkGradeSummary256(x.equip,x.recipe):'';return `<div class="res" data-ri="${i}"><div class="search-result-layout275"><div class="search-result-left275"><div class="reshead"><div class="resname">${esc(ename(x.cfg))}</div><span class="tag ok">조건 달성</span></div><div class="meta">${esc(recipeDisplayName256(x.recipe))} · ${x.cfg.lv}급 ${esc(tname(x.cfg.type))} · ${qualityHtml226(z.color)}${z.pity?' <span class="pity-badge239">천장</span>':''}</div>${searchPenInfo270(x)}${grades?`<div class="rk-grade-row256">${grades}</div>`:''}<div class="route"><span class="tag">${esc(x.rt.npc.place||x.rt.npc.name)} · ${esc(x.rt.npc.name)}</span><span class="arrow218">→</span><span class="tag">제작 #${z.index}</span></div><div class="props">${propsHtml(x.equip)}</div></div>${searchCardSide275(x)}</div></div>`}
function qualityClass226(c){c=Number(c);return c===2?'q-green226':c===3?'q-blue226':c===4?'q-purple226':c===5?'q-orange226':c===6?'q-red226':''}
function qualityHtml226(c){return `<span class="quality226 ${qualityClass226(c)}">${esc(qname(c))}</span>`}
function propsHtml(e){
 const a=[];
 (e.exts||[]).forEach((x,i)=>a.push(`<span class="tag normal-prop226">${i+1}. ${esc(propLabel218(x.prop))} +${esc(formatPropValue(x.prop,x.value))}</span>`));
 (e._make_region||[]).forEach(x=>a.push(`<span class="tag region-prop226">지역 ${esc(propLabel218(x.prop))} +${esc(formatPropValue(x.prop,x.value))}</span>`));
 if(!e._regionHideSpecial)(e.specials||e._make_special||[]).forEach(x=>a.push(`<span class="tag special-prop226">추가재료 ${esc(propLabel218(x.prop))} +${esc(formatPropValue(x.prop,x.value))}</span>`));
 return a.join('')||'추가 옵션 없음'
}
function rkAscendForRefine218(e){
 const cfg=EQUIP_DATA.equipment[String(e.id)]||{};
 if(Number(cfg.lv||e.need_lv)!==90||!cfg.equ_next)return clone(e);
 const next=EQUIP_DATA.equipment[String(cfg.equ_next)];
 if(!next)return clone(e);
 const z=clone(e);z.id=Number(next.id);z.name=ename(next);z.need_lv=Number(next.lv||100);z._rkAscendedFrom=Number(cfg.id);return z;
}
function rkCostText218(e,items,until){try{return formatXilianCostText(sumXilianCosts(e,items,until))}catch(_){return '—'}}
function rkStrongCostText218(plan){if(!plan?.ok)return '—';try{return formatCostChips(plan.bag)}catch(_){return '—'}}
async function rerunOneSearch264(obj,h){
 if(!obj?.make||!obj?.recipe)return;const mud=Math.max(0,Math.min(2500,Number(h.querySelector('#dsearchmud264')?.value)||0)),mjn=Math.max(0,Math.min(200,Number(h.querySelector('#dsearchmj264')?.value)||0));const btn=h.querySelector('#dsearchgo264');if(btn){btn.disabled=true;btn.textContent='계산 중…'}
 const oldMud=R.bud.mud,oldMj=R.bud.mj;R.bud.mud=mud;R.bud.mj=mjn;try{let e=rkAscendForRefine218(virtualFromMake(obj.make,obj.rt?.p?.selectId)),xl=null,mj=null;const r=obj.recipe;
  if(r.reqs.some(x=>['ext1','ext2','ext3','exts','total'].includes(x.where))&&mud>0){xl=await xilianTry264(e,r,new Map(),null);e=xl.equip}
  if(r.reqs.some(x=>['spec','total'].includes(x.where))&&mjn>0){mj=await mangTry264(e,r,new Map(),null);if(mj)e=mj.equip}
  obj.equip=e;obj.xl=xl;obj.mj=mj;obj.cost263={xl:xlCostSummary263(xl),mj:mangCostSummary263(mj)};obj.searchBudget264={mud,mj:mjn};obj._rkXlFlags=xl?.flags?.slice()||[];obj._rkXlN=Math.max(100,xl?.items?.length||0);obj._rkMjN=Math.max(100,mjn);paintDetail(h,obj)
 }finally{R.bud.mud=oldMud;R.bud.mj=oldMj}
}
function paintDetail(h,obj){
 if(!h||!obj)return;
 const e=obj.equip||obj,cfg=EQUIP_DATA.equipment[String(e.id)]||{};
 const actualCost=obj.make?searchCostText269(obj):'';
 const sb=obj.make&&recipeTier256(obj.recipe)===100?`<div class="detail-controls218 search-detail-budget264"><label><b>정련 예산</b><input class="rinput" id="dsearchmud264" type="number" min="0" max="2500" value="${Number(obj.searchBudget264?.mud??obj.xl?.mud??0)}"> 연금니</label><label><b>망정 범위</b><input class="rinput" id="dsearchmj264" type="number" min="0" max="200" value="${Number(obj.searchBudget264?.mj??obj.mj?.attempts??0)}"> 회</label><button type="button" class="rbtn primary" id="dsearchgo264">예산으로 다시 계산</button></div>`:'';
 h.innerHTML=`<details class="box218" open><summary>${esc(e.name||ename(cfg))} 상세</summary><div class="bbody">${sb}${actualCost?`<div class="search-cost263"><b>실제 소모량</b> ${esc(actualCost)}</div>`:''}
 <div class="grid218"><div class="mini"><b>${esc(e.name||ename(cfg))}</b><div class="meta">${cfg.lv||e.need_lv}급 · ${esc(tname(cfg.type||e.typ))} · ${qualityHtml226(e.color)}</div><div class="props">${propsHtml(e)}</div></div>
 <div class="mini"><b>현재 경로</b><div class="route">${obj.make?`<span class="tag">제작 #${obj.make.index}</span>`:'<span class="tag">보유 장비</span>'}${obj.xl?.flags?.some(Boolean)?`<span class="arrow218">→</span><span class="tag">정련 보존 ${obj.xl.flags.filter(Boolean).length}</span>`:''}${obj.mj?`<span class="arrow218">→</span><span class="tag">망정 #${obj.mj.roll.index}</span>`:''}</div></div></div>
 <div class="tabs218" id="dtabs"></div><div id="dpanel"></div></div></details>`;
 const tabs=[['route','제작 경로'],['xl','정련 옵션'],['mj','망정 테이블']];
 if([1,2,3,4].includes(Number(cfg.type||e.typ)))tabs.push(['cl','촉련']);
 const th=h.querySelector('#dtabs');chips(th,tabs.map(x=>({v:x[0],n:x[1]})),v=>R.detailTab===v,v=>{R.detailTab=v;paintDetail(h,obj)});
 const rbtn=h.querySelector('#dsearchgo264');if(rbtn)rbtn.onclick=()=>rerunOneSearch264(obj,h);
 paintDetailPanel(h.querySelector('#dpanel'),obj,R.detailTab);
}
function paintDetailPanel(h,o,tab){
 const e=o.equip||o,cfg=EQUIP_DATA.equipment[String(e.id)]||{};
 if(tab==='route'){
  const route=o.make?`<div class="mini"><b>제작 경로</b><p class="meta">${esc(o.rt?.npc?.place||'')} · ${esc(o.rt?.npc?.name||'')}에서 「${esc(o.rt?.p?.paper?.name||o.rt?.p?.label||ename(cfg))}」 제작 시퀀스의 <b>#${o.make.index}</b> 결과입니다.</p><div class="route"><span class="tag">제작 #${o.make.index}</span>${o.xl?.flags?.some(Boolean)?`<span class="arrow218">→</span><span class="tag">정련 보존 ${o.xl.flags.filter(Boolean).length}</span>`:''}${o.mj?`<span class="arrow218">→</span><span class="tag">${esc(o.mj.mat?.name||'특수재료')} 망정 #${o.mj.roll?.index||''}</span>`:''}</div></div>`:`<div class="mini"><b>보유 장비</b></div>`;
  h.innerHTML=route+(o.cost263?.xl||o.cost263?.mj?`<div class="mini"><b>검색 경로 실제 소모</b><div class="meta">${o.cost263?.xl?`정련 ${esc(o.cost263.xl)}`:''}${o.cost263?.xl&&o.cost263?.mj?' · ':''}${o.cost263?.mj?`망정 ${esc(o.cost263.mj)}`:''}</div></div>`:'');return;
 }
 if(tab==='xl'){
  const base=clone(o.xl?.base||rkAscendForRefine218(e)),baseCfg=EQUIP_DATA.equipment[String(base.id)]||cfg;
  const searchedN=Math.max(0,Number(o.xl?.items?.length||0)),n=Math.max(20,Math.min(1000,Number(o._rkXlN||Math.max(100,searchedN))));o._rkXlN=n;
  let flags=Array.isArray(o._rkXlFlags)?o._rkXlFlags.slice(0,n):(Array.isArray(o.xl?.flags)?o.xl.flags.slice(0,n):Array(n).fill(false));while(flags.length<n)flags.push(false);o._rkXlFlags=flags;
  let p;try{p=rkXilianPlanNative233(toWasmEquip(base),flags)}catch(err){h.innerHTML=`<p class="bad218">${esc(err.message)}</p>`;return}
  const rows=(p.items||[]).slice(0,n),finalEq=p.equip||base;
  const finalExts=(finalEq.exts||[]).map((x,i)=>`${i+1}. ${propLabel218(x.prop)} +${formatPropValue(x.prop,x.value)}`).join(' · ')||'—';const gradeProps=[...new Set((finalEq.exts||[]).map(x=>x.prop))].filter(p=>rkRefineTheoreticalMax256(EQUIP_DATA.equipment[String(finalEq.id)]||baseCfg,p)>0);const gradeHtml=gradeProps.map(p=>`<span class="rk-grade-line256">${esc(propLabel218(p))} ${rkGradeBadge256(finalEq,p)}</span>`).join('');
  const kept=flags.filter(Boolean).length;
  h.innerHTML=`
  <div class="detail-controls218"><label>옵션별 조회 <select class="rinput" id="dxlslot"><option value="0">전체 옵션</option>${[1,2,3].map(v=>`<option value="${v}" ${Number(o._rkXlSlot)===v?'selected':''}>옵션 ${v}</option>`).join('')}</select></label><label>표시 횟수 <select class="rinput" id="dxln">${[20,50,100,200,500,1000].map(v=>`<option value="${v}" ${v===n?'selected':''}>${v}</option>`).join('')}</select></label><span class="meta">보존 ${kept}회 · 전체 소모 ${esc(rkCostText218(base,rows,o.xl?.lastAccept))}</span></div>
  <div class="mini"><b>보존 선택 결과</b><div class="meta">최종 XLLevel ${finalEq.XLLevel??finalEq.xl_level??0}</div><div class="props">${esc(finalExts)}</div></div>
  <div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>보존</th><th>#</th><th>슬롯</th><th>기존 옵션 → 새 옵션</th><th>비용</th><th>정련 단계</th></tr></thead><tbody>${rows.map((x,i)=>{if(o._rkXlSlot&&Number(x.slot)!==Number(o._rkXlSlot))return '';const old=x.old_prop?`${propLabel218(x.old_prop.prop)} +${formatPropValue(x.old_prop.prop,x.old_prop.value)}`:'—';const np=x.prop?`${propLabel218(x.prop.prop)} +${formatPropValue(x.prop.prop,x.prop.value)}`:'—';return `<tr class="${flags[i]?'row-keep':''}"><td><input type="checkbox" data-rkxl="${i}" ${flags[i]?'checked':''}></td><td>${x.index||i+1}</td><td>옵션 ${x.slot||''}</td><td>${esc(old)} → <b>${esc(np)}</b></td><td>×${x.cost_mult||1}</td><td>${x.xl_level_before??''} → ${x.xl_level??''}</td></tr>`}).join('')}</tbody></table></div>`;
  h.querySelector('#dxlslot').onchange=ev=>{o._rkXlSlot=Number(ev.target.value)||0;paintDetailPanel(h,o,'xl')};
  h.querySelector('#dxln').onchange=ev=>{o._rkXlN=Number(ev.target.value);paintDetailPanel(h,o,'xl')};
  h.querySelectorAll('[data-rkxl]').forEach(cb=>cb.onchange=()=>{o._rkXlFlags[Number(cb.dataset.rkxl)]=cb.checked;paintDetailPanel(h,o,'xl')});
  return;
 }
 if(tab==='mj'){
  const mats=specialMaterialsForEquip(e);if(!mats.length){h.innerHTML='<p class="note218">이 장비 부위에 적용 가능한 특수재료가 없습니다.</p>';return}
  const mat=mats.find(x=>Number(x.id)===Number(o._rkMjMat||o.mj?.mat?.id))||mats[0];o._rkMjMat=mat.id;
  const n=Math.max(20,Math.min(200,Number(o._rkMjN||100)));o._rkMjN=n;
  let seq=[];try{seq=predictSpecialAttachSequence(e,mat,n)}catch(err){h.innerHTML=`<p class="bad218">${esc(err.message)}</p>`;return}
  h.innerHTML=`<div class="detail-controls218"><div><b>특수재료</b><div class="chips" id="dmat"></div></div><label>표시 횟수 <select class="rinput" id="dmjn">${[20,50,100,200].map(v=>`<option value="${v}" ${v===n?'selected':''}>${v}</option>`).join('')}</select></label></div>
  <div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>#</th><th>특수재료</th><th>옵션</th><th>값</th><th>현재 검색 경로</th></tr></thead><tbody>${seq.map(x=>`<tr><td>${x.index}</td><td>${esc(mat.name)}</td><td class="special-prop226">${esc(propLabel218(x.prop))}</td><td class="special-prop226">${esc(formatPropValue(x.prop,x.value))}</td><td>${o.mj?.roll?.index===x.index?'<span class="tag ok">선택 결과</span>':''}</td></tr>`).join('')}</tbody></table></div>`;
  const dh=h.querySelector('#dmat');chips(dh,mats.map(x=>({v:x.id,n:x.name})),v=>Number(v)===Number(mat.id),v=>{o._rkMjMat=Number(v);paintDetailPanel(h,o,'mj')});
  h.querySelector('#dmjn').onchange=ev=>{o._rkMjN=Number(ev.target.value);paintDetailPanel(h,o,'mj')};return;
 }
 const typ=Number(cfg.type||e.typ);if(![1,2,3,4].includes(typ)){h.innerHTML='<p class="note218">촉련은 무기만 가능합니다.</p>';return}
 const n=Math.max(30,Math.min(1000,Number(o._rkClN||120)));o._rkClN=n;
 let resp;try{resp=rkStrongPreviewNative233(toWasmEquip(e),n)}catch(err){h.innerHTML=`<p class="bad218">${esc(err.message)}</p>`;return}
 const items=resp?.items||resp||[],startLv=Number(e.level||0),target=Math.max(startLv+1,Math.min(15,Number(o._rkClTarget||Math.min(15,startLv+3))));o._rkClTarget=target;
 const minG=Math.max(1,Math.min(4,Number(o._rkClGrade||3)));o._rkClGrade=minG;
 let plans=null;try{plans=planStrongPath(items.map(x=>Number(x.grade||0)),startLv,target,minG,Number(e.need_lv||cfg.lv||90))}catch(_){plans=null}
 const minSet=plans?.minCost?.ok?plans.minCost.accepts:new Set(),maxSet=plans?.maxValue?.ok?plans.maxValue.accepts:new Set();
 const gname={1:'일반',2:'양호',3:'우수',4:'완벽'};
 h.innerHTML=`<div class="detail-controls218"><label>목표 단계 <select class="rinput" id="dclt">${Array.from({length:Math.max(0,15-startLv)},(_,i)=>startLv+i+1).map(v=>`<option value="${v}" ${v===target?'selected':''}>+${v}</option>`).join('')}</select></label><label>최저 품질 <select class="rinput" id="dclg">${[1,2,3,4].map(v=>`<option value="${v}" ${v===minG?'selected':''}>${gname[v]}</option>`).join('')}</select></label><label>표시 횟수 <select class="rinput" id="dcln">${[30,60,120,200,500,1000].map(v=>`<option value="${v}" ${v===n?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <div class="grid218"><div class="mini"><b>소모 최소 경로</b><div class="meta">${plans?.minCost?.ok?`시도 ${plans.minCost.attempts}회 · ${rkStrongCostText218(plans.minCost)}`:esc(plans?.minCost?.reason||'경로 없음')}</div></div><div class="mini"><b>수치 최대 경로</b><div class="meta">${plans?.maxValue?.ok?`시도 ${plans.maxValue.attempts}회 · ${rkStrongCostText218(plans.maxValue)}`:esc(plans?.maxValue?.reason||'경로 없음')}</div></div></div>
 <div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>#</th><th>품질</th><th>촉련도</th><th>소모 최소</th><th>수치 최대</th></tr></thead><tbody>${items.map((x,i)=>{const idx=Number(x.index||i+1),deg=Number(x.add_lv_prop??x.value??0)/2;return `<tr><td>${idx}</td><td>${esc(x.grade_name||gname[x.grade]||x.grade||'')}</td><td>+${Number.isFinite(deg)?deg:''}%</td><td>${minSet.has(idx)?'<span class="tag ok">수락</span>':'—'}</td><td>${maxSet.has(idx)?'<span class="tag ok">수락</span>':'—'}</td></tr>`}).join('')}</tbody></table></div>`;
 h.querySelector('#dclt').onchange=ev=>{o._rkClTarget=Number(ev.target.value);paintDetailPanel(h,o,'cl')};h.querySelector('#dclg').onchange=ev=>{o._rkClGrade=Number(ev.target.value);paintDetailPanel(h,o,'cl')};h.querySelector('#dcln').onchange=ev=>{o._rkClN=Number(ev.target.value);paintDetailPanel(h,o,'cl')};
}
function paintRegion(m){const S=R.region;m.innerHTML=`<details class="box218" open><summary>지역별 제작 목록</summary><div class="bbody"><div class="grp218"><div class="glab">레벨</div><div class="chips" id="elv"></div></div><div class="grp218" id="gline"><div class="glab">재료</div><div class="chips" id="eline"></div></div><div class="grp218" id="gpart"><div class="glab">부위</div><div class="chips" id="epart"></div></div><div class="grp218" id="geq"><div class="glab">장비</div><div class="chips" id="eeq"></div></div></div></details><div id="eseq"></div>`;const lvs=[...new Set(normalCraftCfgs().filter(e=>routeFor(e.id).length).map(e=>Number(e.lv)))].sort((a,b)=>b-a);chips(q('#elv'),lvs.map(v=>({v,n:v+'급'})),v=>S.lv===v,v=>{S.lv=v;S.line=null;S.part=null;S.eq=null;paintRegion(m)});q('#gline').hidden=S.lv==null;if(S.lv!=null){chips(q('#eline'),[{v:'forge',n:'단조 재료'},{v:'sew',n:'봉제 재료'}],v=>S.line===v,v=>{S.line=v;S.part=null;S.eq=null;paintRegion(m)})}q('#gpart').hidden=!S.line;if(S.line){const ps=[...new Set(normalCraftCfgs().filter(e=>e.lv===S.lv&&routeFor(e.id).length&&(S.line==='sew'?isArmor(e.type):!isArmor(e.type))).map(e=>Number(e.type)))];chips(q('#epart'),ps.map(v=>({v,n:tname(v)})),v=>S.part===v,v=>{S.part=v;S.eq=null;paintRegion(m)})}q('#geq').hidden=S.part==null;if(S.part!=null){const es=normalCraftCfgs().filter(e=>e.lv===S.lv&&Number(e.type)===S.part&&routeFor(e.id).length);chips(q('#eeq'),es.map(e=>({v:e.id,n:ename(e)})),v=>Number(S.eq)===Number(v),v=>{S.eq=Number(v);paintRegion(m)})}if(S.eq)paintRegionSeq(q('#eseq'),S.eq)}
function regionStaticSig226(rt){
 const norm=a=>Array.isArray(a)?a.map(row=>Array.isArray(row)?row.map(v=>typeof v==='number'?Number(v):String(v)):row):[];
 return JSON.stringify([norm(rt?.npc?.tx),norm(rt?.npc?.tx2)]);
}
const REGION_REPS_FORGE231=[40520,40800,30682,30200,30050];
const REGION_REPS_SEW231=[31230,32175,30480,30210];
const REGION_LABELS231={40520:'축검 자금용로',40800:'검왕각',30682:'천도문',30200:'남양도',30050:'망우촌',31230:'명월봉',32175:'십방집',30480:'낙양',30210:'남양도'};
function regionRouteLabel226(rt){return REGION_LABELS231[Number(rt?.npc?.id)]||String(rt?.npc?.place||rt?.npc?.name||'')}
function representativeRoutes226(id){
 const cfg=EQUIP_DATA.equipment[String(id)];
 if(!cfg)return [];
 const ids=isArmor(cfg.type)?REGION_REPS_SEW231:REGION_REPS_FORGE231;
 const by=new Map(craftRoutesForEquip218(id).map(rt=>[Number(rt.npc.id),rt]));
 return ids.map(n=>by.get(n)).filter(Boolean);
}
function allRegionRoutes231(id){return craftRoutesForEquip218(id)}
function regionCell226(z){
 if(!z)return '<div class="r239-empty">—</div>';
 const ext=(z.exts||[]).map(p=>`<span class="normal-prop226">${esc(propLabel218(p.prop))} ${esc(formatPropValue(p.prop,p.value))}</span>`).join(' · ');
 const reg=(z.region||[]).map(p=>`<span class="region-prop226">${esc(propLabel218(p.prop))} ${esc(formatPropValue(p.prop,p.value))}</span>`).join(' · ');
 const pity=z.pity?'<span class="pity-badge239">'+Number(z.pity_order||1)+'천장</span>':'';
 return `<div class="r239-cell"><div class="r225q r239-head">${qualityHtml226(z.color)}${pity}</div>${ext?`<div class="r225ext r239-line"><span class="r239-label">일반</span>${ext}</div>`:''}${reg?`<div class="r225reg r239-line"><span class="r239-label">지역</span>${reg}</div>`:'<div class="r225reg none r239-line"><span class="r239-label">지역</span>없음</div>'}</div>`;
}
function regionSplitPity352(req, normalLimit){
 // Pity draws use LuckySeeds; normal draws use the separate Seeds bucket.
 // Preserve each produced item's original seed and chronological index.
 const requested=Math.max(1,Math.floor(Number(normalLimit)||100));
 const scan=requested+Math.ceil(requested/10)+3;
 const output=rkMakePreviewNative233(req,scan);
 if(output.error)return{normal:[],pity:[],error:output.error};
 const normal=[],pity=[];
 for(const item of output.items||[]){
   if(item.pity){
     pity.push({...item,_regionKind352:'pity',_regionOrdinal352:pity.length+1});
   }else if(normal.length<requested){
     normal.push({...item,_regionKind352:'normal',_regionOrdinal352:normal.length+1});
   }
   if(normal.length===requested)break;
 }
 return{normal,pity};
}
function findSpecialMaterials361(){
 const selectedRecipes=R.recipes.filter(r=>R.use.includes(r.id));
 const recipes=selectedRecipes.length?selectedRecipes:(R.draft?[R.draft]:[]);
 const eligible=new Map();
 for(const recipe of recipes)for(const equip of craftCfgsForRecipe256(recipe)){
  for(const material of specialMaterialsForEquip(equip))eligible.set(Number(material.id),material);
 }
 return [...eligible.values()].sort((a,b)=>Number(a.id)-Number(b.id));
}
function refreshFindSpecial361(){
 const node=q('#craftSpecial361');if(!node)return;
 const available=findSpecialMaterials361();
 if(!available.some(x=>Number(x.id)===Number(R.craftSpecialId)))R.craftSpecialId=0;
 node.innerHTML='<option value="" disabled'+(!R.craftSpecialId?' selected':'')+'>특수재료 선택</option>'+
 available.map(x=>'<option value="'+Number(x.id)+'"'+(Number(x.id)===Number(R.craftSpecialId)?' selected':'')+'>'+esc(specialMaterialDisplayName361(x))+'</option>').join('');
}
function craftSpecialSelect361(currentCfg){
 const mats=currentCfg?specialMaterialsForEquip(currentCfg):findSpecialMaterials361();
 const options=mats;
 const selected=options.some(x=>Number(x.id)===Number(R.craftSpecialId))?Number(R.craftSpecialId):0;
 return '<label class="region-special-select361"><b>최초 특수재료</b> <select class="rinput" id="craftSpecial361" required>'+
 '<option value=""'+(!selected?' selected':'')+' disabled>특수재료 선택</option>'+
 options.map(x=>'<option value="'+Number(x.id)+'"'+(selected===Number(x.id)?' selected':'')+'>'+esc(specialMaterialDisplayName361(x))+'</option>').join('')+'</select></label>';
}
function craftSpecialFor361(cfg){
 const id=Number(R.craftSpecialId||0);
 if(!id)return 0;
 const mat=EQUIP_DATA.special?.[String(id)];
 return mat&&specialMaterialSupportsEquip(mat,cfg)?id:0;
}
function regionImplicitSpecial361(cfg){
 // 지역별 제작 목록은 장비 찾기의 선택과 무관하게 항상 해당 부위의
 // 사용 가능한 특수재료를 적용한 제작 시드로 계산한다.
 const eligible=specialMaterialsForEquip(cfg);
 return Number(eligible[0]?.id||0);
}
function paintRegionSeq(h,id){
 const S=R.region,cfg=EQUIP_DATA.equipment[String(id)];
 if(!ensureRngLoaded()){h.innerHTML='<div class="box218"><div class="bbody"><p class="bad218">save.json을 불러오세요.</p></div></div>';return}
 const count=Math.max(20,Math.min(1000,Number(S.count)||100));
 const token=++S.renderToken;
 const routes=representativeRoutes226(id);
 h.innerHTML=`<details class="box218" open><summary>지역별 제작 시퀀스 · ${esc(ename(cfg))}</summary><div class="bbody"><div class="regionbar225"><label>일반 제작 표시 개수 <select class="rinput" id="regionCount225">${[20,50,100,200,500,1000].map(n=>`<option value="${n}"${n===count?' selected':''}>${n}개</option>`).join('')}</select></label><span class="note218" id="regionInfo225">제작 결과 계산 중…</span></div><div class="region-group352"><h3>천장 전용 제작 결과</h3><p class="note218">천장 전용 시드로 제작한 장비입니다. 일반 제작 회차에 포함되지 않습니다.</p><div class="regionScroll225"><table class="tbl218 regionTbl225"><thead id="regionPityHead352"></thead><tbody id="regionPityBody352"></tbody></table></div><div id="regionPityPager"></div></div><div class="region-group352"><h3>일반 제작 결과</h3><p class="note218">일반 시드로 제작한 순서입니다. 천장 제작 후에도 다음 일반 시드부터 이어집니다.</p><div class="regionScroll225"><table class="tbl218 regionTbl225"><thead id="regionHead225"></thead><tbody id="regionBody225"></tbody></table></div><div id="regionNormalPager"></div></div><div id="regionDetail231"></div></div></details>`;
 q('#regionCount225').onchange=e=>{S.count=Number(e.target.value)||100;paintRegionSeq(h,id)};
 const hd=q('#regionHead225'),bd=q('#regionBody225'),ph=q('#regionPityHead352'),pb=q('#regionPityBody352'),info=q('#regionInfo225');
 if(!hd||!bd||!ph||!pb)return;
 const header=`<tr><th class="sticky225">#</th>${routes.map(rt=>`<th>${esc(regionRouteLabel226(rt))}</th>`).join('')}</tr>`;
 hd.innerHTML=header;ph.innerHTML=header;
 const columns=[];let ri=0;
 const maker=makeRndSnapshot||extractMakeRnd(window.__EQUIP_SAVE_ROOT__)||{};
 const cacheKey=JSON.stringify([
  'region-split-pity-v363',Number(id),count,regionImplicitSpecial361(cfg),
  maker.Seeds?.[String(cfg.type)]?.[String(Math.floor(Number(cfg.lv)/10))],
  maker.IDSeeds?.[String(id)],maker.LuckySeeds?.[String(id)],
  maker.MakeLucky?.[String(id)],
  routes.map(rt=>[Number(rt.npc.id),Number(rt.p.selectId),regionStaticSig226(rt)])
 ]);
 const cached=S.cache.get(cacheKey);
 if(cached){columns.push(...cached);renderRows();return}
 function calcNext(){
  if(token!==S.renderToken)return;
  if(ri>=routes.length){S.cache.set(cacheKey,columns);renderRows();return}
  const rt=routes[ri++];
  if(info)info.textContent=`제작처 ${ri}/${routes.length}곳 계산 중…`;
  setTimeout(()=>{
   if(token!==S.renderToken)return;
   const req={npc_id:rt.npc.id,select_id:rt.p.selectId,equip_id:id,special_id:regionImplicitSpecial361(cfg),min_color:rt.p.paper?.min_color||1,max_color:rt.p.paper?.max_color||4};
   let seq={normal:[],pity:[]};try{seq=regionSplitPity352(req,count)}catch(error){console.warn('지역 제작 시드 계산 오류',error)}
   columns.push({rt,...seq});calcNext();
  },0);
 }
 function renderRows(){
  if(token!==S.renderToken)return;
  const pityCount=Math.max(0,...columns.map(c=>c.pity?.length||0));
  if(info)info.textContent=`제작처 ${columns.length}곳 · 일반 제작 ${count}회 · 천장 ${pityCount}개`
  pb.innerHTML='';bd.innerHTML='';
  let pityPage=1,normalPage=1;
  const addRows=(body,kind,from,to)=>{let html='';
   for(let i=from;i<to;i++){
    const heading=kind==='pity'?`${i+1}천장`:`${i+1}`;
    html+=`<tr><td class="sticky225">${heading}</td>${columns.map((col,ci)=>{
     const entry=kind==='pity'?col.pity?.[i]:col.normal?.[i];
     return `<td class="region-click231" data-route-label="${esc(regionRouteLabel226(col.rt))}" data-region-kind="${kind}" data-region-at="${i}" data-region-col="${ci}">${regionCell226(entry)}</td>`
    }).join('')}</tr>`;
   }
   body.insertAdjacentHTML('beforeend',html)
  };
  const bindClicks=(body)=>body.querySelectorAll('.region-click231').forEach(td=>td.onclick=()=>{
   const kind=td.dataset.regionKind,idx=Number(td.dataset.regionAt),ci=Number(td.dataset.regionCol),col=columns[ci];
   const chosen=kind==='pity'?col?.pity?.[idx]:col?.normal?.[idx];
   if(!chosen)return;
   // Never reinterpret the display ordinal as the production RNG ordinal.
   // This makes the first pity item distinct from the eleventh normal item.
   const rawIndex=Number(chosen.index);
   const req={npc_id:col.rt.npc.id,select_id:col.rt.p.selectId,equip_id:id,special_id:regionImplicitSpecial361(cfg),
     min_color:col.rt.p.paper?.min_color||1,max_color:col.rt.p.paper?.max_color||4};
   const actual=rkMakePreviewNative233(req,rawIndex).items?.[rawIndex-1];
   if(!actual||Boolean(actual.pity)!==(kind==='pity')||
       (kind==='pity'&&Number(actual.pity_order)!==Number(chosen.pity_order))||
       Number(actual.S)!==Number(chosen.S)){
    alert('현재 세이브의 제작 시드가 변경되었습니다. 지역 목록을 다시 열어 계산해 주세요.');return;
   }
   const chosenMake={...actual,_regionKind352:kind,_regionOrdinal352:idx+1};
   const eq=virtualFromMake(chosenMake,col.rt.p.selectId);
   eq._regionHideSpecial=true; // Keep material effects in RNG, hide them only in regional detail presentation.
   showDetailTop233({equip:eq,make:chosenMake,rt:col.rt},'region');
  });
  const drawPage=(kind)=>{
   if(token!==S.renderToken)return;
   const isPity=kind==='pity',body=isPity?pb:bd,total=isPity?pityCount:count,host=q(isPity?'#regionPityPager':'#regionNormalPager');
   const p=eqPageBounds(isPity?pityPage:normalPage,total,isPity?5:10);
   if(isPity)pityPage=p.page;else normalPage=p.page;
   body.innerHTML='';
   if(!total)body.innerHTML='<tr><td colspan="'+(columns.length+1)+'">선택 범위에서 결과가 없습니다.</td></tr>';
   else{addRows(body,kind,p.from,p.to);bindClicks(body);}
   if(host){host.innerHTML=total?eqPageNav(p,kind):'';host.querySelectorAll('[data-eq-page]').forEach(b=>b.onclick=()=>{const delta=b.dataset.eqPage.endsWith('next')?1:-1;if(isPity)pityPage+=delta;else normalPage+=delta;drawPage(kind);body.closest('.region-group352')?.scrollIntoView({block:'start'})});}
  };
  const draw=()=>{drawPage('pity');drawPage('normal');};
  draw();
 }
 calcNext();
}

function paintRegionDetail231(at,id){
 const host=q('#regionDetail231');if(!host)return;
 host.innerHTML='<p class="note218">세부 지역 부가옵 계산 중…</p>';
 const cfg=EQUIP_DATA.equipment[String(id)],routes=allRegionRoutes231(id),rows=[];
 let k=0;
 const step=()=>{
   if(k>=routes.length){
     host.innerHTML=`<details class="box218" open><summary>#${at} 세부 제작지역</summary><div class="bbody"><div class="scroll218"><table class="tbl218"><thead><tr><th>지역</th><th>지역 부가옵</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></div></details>`;return;
   }
   const rt=routes[k++],req={npc_id:rt.npc.id,select_id:rt.p.selectId,equip_id:id,special_id:regionImplicitSpecial361(cfg),min_color:rt.p.paper?.min_color||1,max_color:rt.p.paper?.max_color||4};
   let z=null;try{z=(rkMakePreviewNative233(req,at).items||[])[at-1]||null}catch(_){}
   const reg=(z?.region||[]).map(p=>`${esc(propLabel218(p.prop))} ${esc(formatPropValue(p.prop,p.value))}`).join(' · ')||'지역부가 없음';
   rows.push(`<tr><td>${esc(String(rt.npc.place||rt.npc.name||rt.npc.id))}</td><td class="region-prop226">${reg}</td></tr>`);
   setTimeout(step,0);
 };step();
}
function paintOwned(m){
 syncOwned();const groups=[...new Set(R.owned.map(e=>e._source||'기타'))];
 m.innerHTML=`<details class="box218" open><summary>보유 장비</summary><div class="bbody"><div class="grp218"><input class="rinput" id="oq" type="search" placeholder="이름 / ID / 위치 검색"></div><div id="olist"></div></div></details>`;
 const draw=()=>{const text=(q('#oq').value||'').toLowerCase();const h=q('#olist');h.innerHTML='';
  for(const g of groups){const es=R.owned.filter(e=>(e._source||'기타')===g&&(!text||`${e.name} ${e.id} ${g}`.toLowerCase().includes(text)));if(!es.length)continue;
   const sec=E('details','box218 ownedgroup218');sec.open=R.ownedExpandedGroup===g;sec.addEventListener('toggle',()=>{if(sec.open)R.ownedExpandedGroup=g;else if(R.ownedExpandedGroup===g)R.ownedExpandedGroup=null});const sum=E('summary','',`${g} (${es.length})`);sec.append(sum);const body=E('div','bbody');const l=E('div','ownedlist');
   let drawn=false;const renderGroup=()=>{if(drawn)return;drawn=true;for(const e of es){const c=E('div','res');c.innerHTML=`<div class="resname">${esc(e.name)}</div><div class="meta">${esc(tname(e.typ))} · ${esc(qname(e.color))} · ID ${e.id}</div><div class="props">${propsHtml(e)}</div>`;c.onclick=()=>{R.ownedExpandedGroup=g;R.sel=e;refreshSel();paintOwnedDetailPage(q('#rmain'),e)};l.append(c)}};if(text)sec.open=true;if(sec.open)renderGroup();sec.addEventListener('toggle',()=>{if(sec.open)renderGroup()});body.append(l);sec.append(body);h.append(sec)}
 };
 q('#oq').oninput=draw;draw();
}
const oldLoad=window.loadSaveData;if(typeof oldLoad==='function')window.loadSaveData=function(j){const v=oldLoad(j);R.region.cache.clear();R.region.renderToken++;syncOwned();if(R.view==='owned')paintOwned(q('#rmain'));else if(R.view==='find')paintFind(q('#rmain'));return v};

/* ===== v2.64 Roboking-native equipment engine (v2.75 keeps this stable base; only budget-max search/cost display patched) =====
   No embedded ZIP/WASM engine. Formulas follow current roboking123/jianghu-helper JS:
   whale/wsel -> make -> xilian -> mangjing -> cuilian. */
const RK_XL_SLOT_PCT233=[100,75,50,50,50];
const RK_XL_TIER_W233=[70,25,4,1];
const RK_XL_TIER_RANGE233=[[75,95],[95,110],[110,120],[120,125]];
const RK_XL_MUD_PCT233=[60,70,80,90,100];
const RK_XL_PROP_ORDER233=['atk_add','hit_add','def_add','hp_add','speed_add','dodge_add','parry_add','def_ign','unarmed_add','sword_add','blade_add','stick_add','hp_back','mp_back','mp_f','dmg_off','dmg_ref','blood','renxing','po_parry','po_dodge','atk_extend','xx_prob','gangqi','neij'];
const RK_MAKE_PROP_ORDER233=['atk_add','hit_add','def_add','hp_add','speed_add','dodge_add','parry_add','def_ign','unarmed_add','sword_add','blade_add','stick_add','hp_back','mp_back','mp_f','dmg_off','dmg_ref','blood','renxing','po_parry','po_dodge','atk_extend','xx_prob','xx_crit'];
const RK_MAKE_TIER_W233=[70,25,4,1],RK_MAKE_TIER_RANGE233=[[85,105],[105,120],[120,130],[130,135]],RK_MAKE_SLOT_PCT233=[100,75,50,50,50],RK_MAKE_EXT_COUNT233={1:0,2:1,3:2,4:3,5:3};
const RK_CL_GRADE_W233=[40,50,9,1],RK_CL_GRADE_MULT233=[600,700,800,1000],RK_CL_MAX233=15,RK_CL_STONES233=[3030,3029,3028,3027];
function rkIntBetween233(seed,lo,hi){const d=rkWhale228(seed,hi-lo+1);return{seed:d.seed,value:lo+d.value-1}}
function rkXilianMudPct233(mud){return RK_XL_MUD_PCT233[Math.min(RK_XL_MUD_PCT233.length-1,Math.floor(mud/20))]}
function rkXilianValue233(base,prop,pct,slot,mudPct){const sp=RK_XL_SLOT_PCT233[Math.min(RK_XL_SLOT_PCT233.length-1,slot-1)];let v=base*pct/100*sp/100*mudPct/100;if(base>=1||['mp_back','mp_f'].includes(prop))v=Math.max(1,Math.floor(v));return v}
function rkXilianRoll233(seed,pool,slotCount,mud=1e6){const s1=rkWsel228(seed,new Array(slotCount).fill(100));const names=RK_XL_PROP_ORDER233.filter(p=>pool&&pool[p]);const s2=rkWsel228(s1.seed,names.map(p=>Number(pool[p][1]||0)));const prop=names[s2.index];if(!prop)return{seed:s2.seed,slot:s1.index+1,prop:'',value:0,maxValue:0,tier:0,pct:0};const base=Number(pool[prop][0]||0);const s3=rkWsel228(s2.seed,RK_XL_TIER_W233);const rg=RK_XL_TIER_RANGE233[s3.index];const s4=rkIntBetween233(s3.seed,rg[0],rg[1]);return{seed:s4.seed,slot:s1.index+1,prop,tier:s3.index,pct:s4.value,value:rkXilianValue233(base,prop,s4.value,s1.index+1,rkXilianMudPct233(mud)),maxValue:rkXilianValue233(base,prop,s4.value,s1.index+1,100)}}
function rkXilianSequence233(eq,total){const cfg=EQUIP_DATA.equipment[String(eq.id)]||{};const pool=cfg.exts||{};const slotCount=Math.max(1,(eq.exts||[]).length||3);let seed=Number(eq.CZSeed||0),out=[];if(!Number.isSafeInteger(seed)||seed<1)return out;for(let i=0;i<total;i++){const x=rkXilianRoll233(seed,pool,slotCount,1e6);seed=x.seed;out.push({at:i+1,...x})}return out}
function rkXilianPlanNative233(eq,accepts){
 const z=clone(eq),seq=rkXilianSequence233(z,accepts.length),items=[];
 z.exts=(z.exts||[]).map(x=>({prop:x.prop,value:x.value}));
 z.xilian_marks=Array.isArray(z.xilian_marks)?z.xilian_marks.slice():[];
 const cfg=EQUIP_DATA.equipment[String(z.id)]||{},pool=cfg.exts||{};
 let lvl=Number(z.XLLevel||0),spent=0;
 for(let i=0;i<seq.length;i++){
  const x=seq[i],slot=x.slot,old=z.exts[slot-1]?clone(z.exts[slot-1]):null;
  const mult=[1,2,4,8][Math.min(3,new Set(z.xilian_marks.map(Number)).size)]||8;
  const value=rkXilianValue233(Number(pool[x.prop]?.[0]||0),x.prop,x.pct,slot,rkXilianMudPct233(Number(eq.XLLevel||0)+spent));
  const accepted=!!accepts[i];
  if(accepted){z.exts[slot-1]={prop:x.prop,value};if(!z.xilian_marks.map(Number).includes(slot))z.xilian_marks.push(slot);lvl++}
  items.push({index:i+1,slot,old_prop:old,prop:{prop:x.prop,value},max_value:x.maxValue,cost_mult:mult,xl_level_before:lvl-(accepted?1:0),xl_level:lvl,accepted,tier:x.tier,pct:x.pct});
  spent+=mult;
 }
 z.CZSeed=seq.length?seq[seq.length-1].seed:z.CZSeed;z.XLLevel=lvl;
 return{items,equip:z,total_lianjin:spent}
}
function rkMakeExts233(seed,cfg,color){let s=seed,names=RK_MAKE_PROP_ORDER233.concat(color===5&&Number(cfg.lv)>=100?['gangqi','neij']:[]).filter(p=>cfg.exts&&cfg.exts[p]),weights=names.map(p=>Number(cfg.exts[p][1]||0)),out=[];const n=RK_MAKE_EXT_COUNT233[color]||0;for(let i=0;i<n;i++){const a=rkWsel228(s,weights);s=a.seed;const prop=names[a.index];const b=rkWsel228(s,RK_MAKE_TIER_W233);s=b.seed;const rg=RK_MAKE_TIER_RANGE233[b.index],c=rkIntBetween233(s,rg[0],rg[1]);s=c.seed;if(color===5)continue;const base=Number(cfg.exts[prop]?.[0]||0);let v=base*c.value/100*RK_MAKE_SLOT_PCT233[Math.min(i,4)]/100;if(base>=1)v=Math.max(1,Math.floor(v));out.push({prop,value:v,tier:b.index,pct:c.value})}if(color===5)out=names.slice(0,3).map(prop=>({prop,value:Number(cfg.exts[prop][0]||0)}));return{seed:s,exts:out}}
function rkMakePreviewNative233(req,n){
 const cfg=EQUIP_DATA.equipment[String(req.equip_id)]||{},paper=EQUIP_DATA.papers[String(req.select_id)]||Object.values(EQUIP_DATA.papers||{}).find(p=>Number(p.dz_equip)===Number(req.equip_id)),npc=EQUIP_DATA.craftsman[String(req.npc_id)]||{};
 if(!cfg||!paper||!npc)return{items:[],error:'제작 데이터 없음'};
 const st=makeRndSnapshot||extractMakeRnd(window.__EQUIP_SAVE_ROOT__)||{},tier=String(Math.floor(Number(cfg.lv)/10));
 const sharedRaw=st.Seeds?.[String(cfg.type)]?.[tier],sharedBucket=Number(sharedRaw);
 let bucket=Number(cfg.lv)>=100?Number(st.IDSeeds?.[String(cfg.id)]??(sharedBucket+Number(cfg.id))):sharedBucket;
 if(!Number.isFinite(bucket))return{items:[],error:'제작 RNG 없음'};
 let luckyBucket=Number(cfg.lv)>=90?Number(st.LuckySeeds?.[String(cfg.id)]):Number(st.LuckySeeds?.[String(cfg.type)]?.[tier]);
 let luckyKnown=Number.isFinite(luckyBucket),lucky=Number(st.MakeLucky?.[String(cfg.id)]?.count||0),out=[],pityOrder=0;
 for(let i=0;i<n;i++){
   const pity=lucky>=10;if(pity)pityOrder++;
   /* Roboking: 90급 이상에서 LuckySeeds가 아직 없으면 첫 천장 순간 현재 일반 버킷으로 천장 전용 시드를 생성한다. */
   if(pity&&!luckyKnown&&Number(cfg.lv)>=90){
     const birthBucket=Number(cfg.lv)>=100?sharedBucket:bucket;
     if(Number.isFinite(birthBucket)){luckyBucket=birthBucket+Number(cfg.id);luckyKnown=true}
   }
   const blind=pity&&!luckyKnown;
   const baseBucket=pity?(luckyKnown?luckyBucket:0):bucket,seed=baseBucket+Number(paper.id);
   const sd={MJSeed:Math.floor(seed/10)+Number(paper.id)*123,CZSeed:Math.floor(seed/10)+Number(paper.id)*321};
   let z=seed;
   // v2.64 Roboking parity: 천장도 품질 RNG 1회는 진행하지만, 범위는 max~max 한 칸만 사용한다.
   const maxColor=Number(req.max_color??paper.max_color), normalMin=Number(req.min_color??paper.min_color);
   const drawMin=pity?maxColor:normalMin;
   const slice=(npc.shouyi||[]).slice(drawMin-1,maxColor);
   const csel=rkWsel228(z,slice.reduce((a,b)=>a+Number(b||0),0)>0?slice:[0]);z=csel.seed;
   let color=drawMin+csel.index;
   Object.keys(cfg.base||{}).forEach(k=>{if(k!=='gq_base')z=rkWhale228(z,1).seed});
   const ex=rkMakeExts233(z,cfg,color);z=ex.seed;
   const regions=[];for(const k of ['tx','tx2']){const rr=rkRegionRoll228(z,npc[k],cfg.lv);z=rr.seed;if(rr.got)regions.push(rr.got)}
   let special=[];if(req.special_id){const mat=EQUIP_DATA.special[String(req.special_id)];if(mat){try{const props=specialMaterialProperties(mat),pd=drawWeightedIndex(z,props.map(x=>x.weight),'재료옵션');z=pd.seed;const qd=drawWeightedIndex(z,[5000,500,50,5,1],'재료품질');z=qd.seed;const ranges=[[85,95],[95,105],[105,115],[115,125],[125,150]],rg=ranges[qd.index],fd=drawWhaleInt(z,rg[1]-rg[0]+1);z=fd.seed;const factor=rg[0]+fd.value-1,base=specialMaterialBaseValue(mat,cfg.lv,pd.index);special=[{prop:props[pd.index].prop,value:scaleSpecialMaterialValue(base,factor)}]}catch(_){}}}
   out.push({index:i+1,equip_id:Number(cfg.id),name:ename(cfg),color,exts:ex.exts,region:regions,special,MJSeed:sd.MJSeed,CZSeed:sd.CZSeed,S:z,pity:!!pity,pity_order:pity?pityOrder:0,blind:!!blind,seed_kind:pity?'pity':'normal'});
   if(pity){luckyBucket=rkWhale228(luckyKnown?luckyBucket:0,99999999).seed;lucky=0}
   else{bucket=rkWhale228(bucket,99999999).seed;lucky=color>=Number(req.max_color??paper.max_color)?0:lucky+1}
 }
 return{items:out}
}
function rkStrongPreviewNative233(eq,n){let s=Number(eq.S||0),items=[];if(!Number.isSafeInteger(s)||s<1)return{items:[],error:'촉련 S 없음'};for(let i=1;i<=n;i++){const d=rkWsel228(s,RK_CL_GRADE_W233);s=d.seed;items.push({index:i,grade:d.index+1,seed_after:s})}return{items}}
function rkCuilianCost233(lv,level){const row=EQUIP_DATA.qianghua?.[String(level)],tier=String(Math.min(Math.floor(Number(lv||0)/10)+1,11));return row?.costs?.[tier]||null}
function rkCuilianGain233(g,level){const row=EQUIP_DATA.qianghua?.[String(level)];return row?Math.floor(RK_CL_GRADE_MULT233[g-1]*Number(row.qhcd||0)):0}
function rkNativeRaw233(e){return{CZSeed:Number(e.CZSeed||0),MJSeed:Number(e.MJSeed||0),S:Number(e.S||0),EnExts:(e.exts||[]).map(x=>({Key:x.prop,Value:x.value})),EnMans:(e._make_region||[]).map(x=>({Key:x.prop,Value:x.value})),EnSpecials:(e.specials||e._make_special||[]).map(x=>({Key:x.prop,Value:x.value})),Color:Number(e.color||0),Level:Number(e.level||0),LvProp:Number(e.lv_prop||0)}}
function rkDetailHead233(e,cfg){return `<div class="rk-detail-head233"><div><b>${esc(e.name||ename(cfg))}</b><div class="meta">${cfg.lv||e.need_lv}급 · ${esc(tname(cfg.type||e.typ))} · ${qualityHtml226(e.color)}${e._make_pity?' <span class="pity-badge239">천장</span>':''}</div></div><div class="props">${propsHtml(e)}</div></div>`}
const RK237={mode:'cp',xlMud:500,xlSlot:0,mjN:20,mjShowAll:false,clMode:'quality',clScan:100,clMinGrade:3,clTargetPct:78,clCostMode:false};
function rkSeen237(v){return Number(v||0)>=1?Math.floor(Number(v||0)):Math.round(Number(v||0)*10000)/10000}
function rkUpperHull237(points){const a=points.slice().sort((x,y)=>x.mud-y.mud||x.total-y.total),h=[];for(const p of a){while(h.length>=2&&((h[h.length-1].mud-h[h.length-2].mud)*(p.total-h[h.length-2].total)-(h[h.length-1].total-h[h.length-2].total)*(p.mud-h[h.length-2].mud))>=0)h.pop();h.push(p)}return h}
function rkXlCurve237(eq,prop,mudCap,scan){const cfg=EQUIP_DATA.equipment[String(eq.id)]||{},pool=cfg.exts||{},base=Number(pool[prop]?.[0]||0),slotCount=Math.max(1,(eq.exts||[]).length||3);if(!base||Number(cfg.lv||0)<90)return null;const marked=new Set((eq.xilian_marks||[]).map(Number).filter(x=>x>=1&&x<=slotCount)),mud0=Number(eq.XLLevel||0),native={},keep={};for(let i=1;i<=slotCount;i++){native[i]=(eq.exts||[])[i-1]||null;keep[i]=native[i]?.prop===prop?Number(native[i].value||0):0}const seq=rkXilianSequence233(eq,scan),hits={},onSlot={};for(let i=1;i<=slotCount;i++){hits[i]=[];onSlot[i]=[]}for(const x of seq){if(onSlot[x.slot])onSlot[x.slot].push(x);if(x.prop===prop&&hits[x.slot])hits[x.slot].push(x)}
 // Search across the whole affordable RNG horizon, not just its first ten matching rolls.
 for(const slot of Object.keys(hits)){
  const all=hits[slot].filter(x=>x.at<=Math.max(1,mudCap)),chosen=new Map();
  const offer=x=>{if(x)chosen.set(x.at,x)};
  all.slice(0,4).forEach(offer);
  for(const fraction of [0.125,0.25,0.5,0.75,1]){
   const subset=all.filter(x=>x.at<=Math.floor(mudCap*fraction));
   subset.sort((a,b)=>b.pct-a.pct||a.at-b.at);
   subset.slice(0,3).forEach(offer);
  }
  hits[slot]=[...chosen.values()].sort((a,b)=>a.at-b.at);
 }
 const evalP=picks=>{let mud=mud0,prev=0,marks=new Set(marked),got={...keep},end={...native},steps=[];for(const pk of picks.slice().sort((a,b)=>a.at-b.at)){const mult=[1,2,4,8][Math.min(3,marks.size)];mud+=mult*(pk.at-prev-1);// Resolve CP step against the actual refinement roll, including padding steps.
// The optimization target's base/prop must not be used to display a different roll.
const originalRoll=seq[pk.at-1];
if(!originalRoll||originalRoll.slot!==pk.slot||originalRoll.prop!==pk.prop)
 throw Error('정련 CP 경로와 실제 회차의 옵션이 일치하지 않습니다.');
const actualProp=originalRoll.prop;
const actualBase=Number(pool[actualProp]?.[0]||0);
const v=rkXilianValue233(actualBase,actualProp,originalRoll.pct,originalRoll.slot,rkXilianMudPct233(mud));
got[pk.slot]=actualProp===prop?v:0;
end[pk.slot]={prop:actualProp,value:v};
const stepMud=mult*(pk.at-prev-1)+mult;
steps.push({at:pk.at,slot:originalRoll.slot,prop:actualProp,v,mult,tier:Math.min(4,Math.floor(mud/20)),mud:stepMud,mudTo:mud+mult-mud0,pad:!!pk.pad});marks.add(pk.slot);mud+=mult;prev=pk.at}let total=0;for(const x of Object.values(got))total+=rkSeen237(x);return{mud:mud-mud0,total,steps,end}};const mudBefore=(events,at)=>{let mud=mud0,prev=0,c=marked.size;for(const e of events){if(e.at>=at)break;const mult=[1,2,4,8][Math.min(3,c)];mud+=mult*(e.at-prev-1)+mult;if(!marked.has(e.slot))c++;prev=e.at}return mud+[1,2,4,8][Math.min(3,c)]*(at-prev-1)};const addedBy=(events,m,at)=>{let add=0,prev=m,c=marked.size;for(const e of events){if(e.at<=m){if(!marked.has(e.slot))c++;continue}if(e.at>=at)break;add+=([1,2,4,8][Math.min(3,c+1)]-[1,2,4,8][Math.min(3,c)])*(e.at-prev);if(!marked.has(e.slot))c++;prev=e.at}return add+([1,2,4,8][Math.min(3,c+1)]-[1,2,4,8][Math.min(3,c)])*(at-prev-1)};const byAt=(x,y)=>x.at-y.at;const padVariants=picks=>{const out=[],full=80;if(picks.every(pk=>mudBefore(picks,pk.at)>=full))return[picks];const rec=(j,events)=>{if(j===picks.length){out.push(events);return}rec(j+1,events);const pj=picks[j];if(marked.has(pj.slot)||events.length-picks.length>=2)return;const cands=onSlot[pj.slot];let n=0;while(n<cands.length&&cands[n].at<pj.at)n++;if(!n)return;const chosen=new Set();for(const pk of picks){if(pk.at<=cands[0].at)continue;const have=mudBefore(events,pk.at),next=[20,40,60,80].find(T=>T>have);if(next==null)continue;for(const T of [next,full]){let lo=0,hi=n-1,best=-1;while(lo<=hi){const mid=(lo+hi)>>1;if(have+addedBy(events,cands[mid].at,pk.at)>=T){best=mid;lo=mid+1}else hi=mid-1}if(best>=0)chosen.add(best)}}for(const ix of chosen){const x=cands[ix];rec(j+1,events.concat([{at:x.at,slot:x.slot,prop:x.prop,pct:x.pct,pad:true}]).sort(byAt))}};rec(0,picks);return out};const zero=evalP([]),combos=[zero],slots=Object.keys(hits).filter(k=>hits[k].length).map(Number);for(let mask=1;mask<(1<<slots.length);mask++){const use=slots.filter((_,i)=>mask&(1<<i)),lists=use.map(k=>hits[k]);const rec=(i,a)=>{if(i===lists.length){const picks=a.slice().sort(byAt);for(const events of padVariants(picks)){const z=evalP(events);if(z.mud<=mudCap)combos.push(z)}return}for(const x of lists[i])rec(i+1,a.concat(x))};rec(0,[])}combos.sort((x,y)=>x.mud-y.mud||y.total-x.total);const front=[];let best=-Infinity;for(const x of combos)if(x.total>best+1e-12){front.push(x);best=x.total}return{front,base,slotCount}}
function rkXlPlanRows237(eq,prop){
 if(RK237.mode==='all'||RK237.mode==='manual')return rkXilianSequence233(eq,1000).filter(x=>(!prop||x.prop===prop)&&(!RK237.xlSlot||x.slot===RK237.xlSlot)).map(x=>({raw:x}));
 const c=rkXlCurve237(eq,prop,RK237.xlMud,1000);
 if(!c)return[];
 const within=c.front.filter(x=>x.mud<=RK237.xlMud);
 if(!within.length)return[];
 if(RK237.mode==='budget')return[within.reduce((best,x)=>!best||x.total>best.total?x:best,null)];
 if(RK237.mode==='top')return[within[within.length-1]];
 if(RK237.mode==='hit')return[within.find(x=>x.total>within[0].total)||within[within.length-1]];
 return rkUpperHull237(within);
}
function rkMjRuns237(e,mat,prop,n){
 const seq=rkMjSequence273(e,mat,n),curCfg=EQUIP_DATA.equipment[String(e.id)]||{},lv=rkMjLevelInfo273(e);
 const current=((e.specials&&e.specials.length)?e.specials:(e._make_special||[])).filter(x=>x.prop===prop).reduce((a,x)=>Math.max(a,Number(x.value||0)),0);
 const showing100=Number(curCfg.lv||e.need_lv||0)>=lv.toLv;
 let best=current,out=[];
 for(const x of seq){
   if(x.prop!==prop)continue;
   const v=showing100?x.v100:x.v90;
   if(v>best){best=v;out.push({...x,v})}
 }
 return out
}
const RK_CL_PRICE237={3027:10,3028:40,3029:80,3030:210};
function rkClSeq237(seed,n){let s=Number(seed||0),o=[];for(let i=0;i<n&&s>0;i++){const d=rkWsel228(s,[40,50,9,1]);s=d.seed;o.push(d.index+1)}return o}
function rkClPlan237(e,cfg){
 const level0=Number(e.level||0),remain=15-level0;
 if(remain<=0)return null;
 const M=Math.max(remain,Math.min(1000,RK237.clScan)),seq=rkClSeq237(e.S,M),grades=['','일반','양호','우수','완벽'];
 const money=c=>(RK_CL_PRICE237[c?.mat]||0)*Number(c?.num||0)+Number(c?.silver||0);
 const baseGain=Math.max(0,Number(e.lv_prop||0)); // game unit: 1 = 0.5% 촉련도
 const targetUnits=Math.max(baseGain,Math.min(200,Math.ceil(Number(RK237.clTargetPct||0)*2-1e-9)));
 const targetAdd=Math.max(0,targetUnits-baseGain);
 const pctMode=RK237.clMode==='percent', minGrade=Math.max(1,Math.min(4,Number(RK237.clMinGrade||1)));
 const key=(L,G)=>`${L}|${G}`;
 const better=(a,b)=>!a||b.money<a.money||(b.money===a.money&&(b.rong<a.rong||(b.rong===a.rong&&b.gain>a.gain)));
 let cur=new Map();cur.set(key(level0,0),{level:level0,gain:0,money:0,rong:0,steps:[],stones:{},silver:0});
 let best=null;
 for(let k=0;k<M;k++){
   // 각 RNG 회차는 실제 촉련 시도다. 목표 결과를 건너뛰더라도 현재 단계의
   // 촉련석/은전이 반드시 소모되므로 이전 상태를 공짜로 carry 하지 않는다.
   const raw=seq[k],nxt=new Map();
   for(const st of cur.values()){
     if(st.level>=15){
       const doneKey=key(st.level,st.gain),doneOld=nxt.get(doneKey);
       if(better(doneOld,st))nxt.set(doneKey,st);
       continue;
     }
     const nextLv=st.level+1,c=rkCuilianCost233(cfg.lv,nextLv);if(!c)continue;
     const addAttempt=(shown,rongUsed)=>{
       if(!pctMode&&shown<minGrade)return;
       const g=rkCuilianGain233(shown,nextLv),ng=pctMode?Math.min(targetAdd,st.gain+g):st.gain+g;
       const stones={...st.stones,[c.mat]:(st.stones[c.mat]||0)+Number(c.num||0)};
       const ns={level:nextLv,gain:ng,money:st.money+money(c),rong:st.rong+rongUsed,stones,silver:st.silver+Number(c.silver||0),steps:st.steps.concat({roll:k+1,level:nextLv,grade:raw,shown,rongs:rongUsed,cost:c,gain:g})};
       const kk=key(nextLv,ng),old=nxt.get(kk);if(better(old,ns))nxt.set(kk,ns);
     };
     // 취소: 같은 단계에서 재료와 은전은 소모됨
     const stonesSkip={...st.stones,[c.mat]:(st.stones[c.mat]||0)+Number(c.num||0)};
     const sk={...st,money:st.money+money(c),stones:stonesSkip,silver:st.silver+Number(c.silver||0),steps:st.steps.concat({roll:k+1,level:null,grade:raw,shown:raw,rongs:0,cost:c,gain:0})};
     const skKey=key(st.level,st.gain),skOld=nxt.get(skKey);if(better(skOld,sk))nxt.set(skKey,sk);
     addAttempt(raw,0);
     if(raw<4)addAttempt(raw+1,nextLv); // 용화제: 현재 결과 한 단계 상승, 소모량=진입 단계
   }
   cur=nxt;
   for(const st of cur.values())if(st.level===15&&(!pctMode||baseGain+st.gain>=targetUnits)){
     if(!best||better(best,st))best=st;
   }
   if(best&&k+1>=remain)break;
 }
 if(!best)return{ok:false,mode:pctMode?'percent':'quality',reason:pctMode?`앞 ${M}회 안에 ${RK237.clTargetPct}% 이상 경로가 없습니다.`:`앞 ${M}회 안에 ${grades[minGrade]} 이상만으로 +15 경로가 없습니다.`,baseGain,targetUnits};
 return{ok:true,mode:pctMode?'percent':'quality',steps:best.steps,rolls:best.steps.length,stones:best.stones,silver:best.silver,rong:best.rong,gain:best.gain,baseGain,finalGain:baseGain+best.gain,targetUnits,minGrade};
}

function rkClFallback252(e,cfg){
 const level0=Number(e.level||0),remain=Math.max(0,15-level0),M=Math.max(remain,Math.min(5000,RK237.clScan));
 const seq=rkClSeq237(e.S,M),baseGain=Math.max(0,Number(e.lv_prop||0));
 // 완벽만 수락: 원시 완벽(4) 또는 우수(3)+용화제 승급만 사용.
 let pl=level0,pg=0,pr=0,psteps=[];
 for(let k=0;k<seq.length&&pl<15;k++){
   const raw=seq[k];
   if(raw===4||raw===3){
     const next=pl+1,g=rkCuilianGain233(4,next);pl=next;pg+=g;pr=k+1;
     psteps.push({roll:k+1,level:pl,raw,rongs:raw===3?pl:0,gain:g});
   }
 }
 // 같은 시퀀스에서 촉련도를 최대화: 매 회차 스킵 또는 현재 품질을 한 단계 용화제 승급해 수락 가능.
 let cur=new Map([[level0,{level:level0,gain:0,steps:[]}]]);
 const better=(a,b)=>!a||b.gain>a.gain;
 for(let k=0;k<seq.length;k++){
   const raw=seq[k],nxt=new Map(cur);
   for(const st of cur.values()){
     if(st.level>=15)continue;
     const next=st.level+1;
     for(const shown of [...new Set([raw,Math.min(4,raw+1)])]){
       const g=rkCuilianGain233(shown,next);
       const ns={level:next,gain:st.gain+g,steps:st.steps.concat({roll:k+1,level:next,raw,shown,rongs:shown>raw?next:0,gain:g})};
       if(better(nxt.get(next),ns))nxt.set(next,ns);
     }
   }
   cur=nxt;
 }
 let best=null;
 for(const st of cur.values()){
   if(!best||st.level>best.level||(st.level===best.level&&st.gain>best.gain))best=st;
 }
 const maxFinal=baseGain+Number(best?.gain||0),perfectFinal=baseGain+pg;
 return {scan:M,perfect:{level:pl,count:pl-level0,rolls:pr,gain:pg,finalGain:perfectFinal,steps:psteps},max:{level:Number(best?.level||level0),count:Number(best?.level||level0)-level0,gain:Number(best?.gain||0),finalGain:maxFinal,steps:best?.steps||[]}};
}
function rkClFallbackCost254(e,cfg,steps){
 const accepted=new Map((steps||[]).map(x=>[Number(x.roll),x]));
 const last=(steps||[]).reduce((m,x)=>Math.max(m,Number(x.roll)||0),0);
 let level=Number(e.level||0),silver=0,rong=0,stones={};
 for(let roll=1;roll<=last;roll++){
   const c=rkCuilianCost233(cfg.lv,level+1);if(!c)break;
   stones[c.mat]=(stones[c.mat]||0)+Number(c.num||0);
   silver+=Number(c.silver||0);
   const a=accepted.get(roll);
   if(a){ if(Number(a.rongs||0)>0)rong+=Number(a.rongs||0); level++; }
 }
 return {attempts:last,stones,silver,rong};
}
function rkClFallbackCostHtml254(c){
 const stones=Object.entries(c.stones||{}).map(([id,n])=>`${esc(EQUIP_DATA.itemNames?.[String(id)]||id)} ${n}개`).join(' · ')||'0개';
 return `시도 <b>${c.attempts}</b>회 · 촉련석 ${stones} · 용화제 <b>${c.rong}</b>개 · 은전 <b>${moneyText271(c.silver)}</b>`;
}
function rkClFallbackHtml252(e,cfg){
 const f=rkClFallback252(e,cfg),p=f.perfect,m=f.max,grades=['','일반','양호','우수','완벽'];
 const pct=u=>(Number(u||0)/2).toFixed(1).replace(/\.0$/,''),stat=u=>(Number(u||0)/10).toFixed(1).replace(/\.0$/,'');
 const pc=rkClFallbackCost254(e,cfg,p.steps),mc=rkClFallbackCost254(e,cfg,m.steps);
 const perfectRows=(p.steps||[]).map(x=>`<tr><td>${x.roll}</td><td>+${x.level}</td><td class="clg4">${x.raw===3?'우수 → 완벽':'완벽'}</td><td>${x.rongs?'사용':''}</td><td>+${pct(x.gain)}% / 실제 +${stat(x.gain)}%</td></tr>`).join('')||'<tr><td colspan="5">범위 안에 수락 가능한 완벽 결과가 없습니다.</td></tr>';
 const maxRows=(m.steps||[]).map(x=>`<tr><td>${x.roll}</td><td>+${x.level}</td><td class="clg${x.shown}">${grades[x.raw]}${x.shown>x.raw?` → ${grades[x.shown]}`:''}</td><td>${x.rongs?'사용':''}</td><td>+${pct(x.gain)}% / 실제 +${stat(x.gain)}%</td></tr>`).join('')||'<tr><td colspan="5">수락 경로가 없습니다.</td></tr>';
 return `<div class="rk237-total rk-cl-fallback252"><b>범위 내 대안</b> · 완벽만 선택 시 <b>+${p.level}</b>까지 (${p.count}단계${p.rolls?` · 마지막 완벽 ${p.rolls}회차`:''}) · 그때 촉련도 <b>${pct(p.finalGain)}%</b> / 실제 가산 <b>${stat(p.finalGain)}%</b><br><span class="note218">완벽 유지 경로 비용 · ${rkClFallbackCostHtml254(pc)}</span><br>같은 ${f.scan}회 시퀀스에서 가능한 최대: <b>+${m.level}</b> · 촉련도 <b>${pct(m.finalGain)}%</b> / 실제 가산 <b>${stat(m.finalGain)}%</b> <span class="note218">(용화제 승급 사용 포함)</span><br><span class="note218">범위 내 최대값 경로 비용 · ${rkClFallbackCostHtml254(mc)}</span></div>
 <details class="rk-cl-fallback-path252" open><summary><b>완벽 유지 경로 · 언제 촉련할지</b></summary><div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>몇 번째</th><th>단계</th><th>결과</th><th>용화제</th><th>촉련도 / 실제 가산</th></tr></thead><tbody>${perfectRows}</tbody></table></div><div class="rk237-total"><b>경로 총소모</b> · ${rkClFallbackCostHtml254(pc)}</div></details>
 <details class="rk-cl-fallback-path252" open><summary><b>범위 내 최대값 경로 · 언제 촉련할지</b></summary><div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>몇 번째</th><th>단계</th><th>결과</th><th>용화제</th><th>촉련도 / 실제 가산</th></tr></thead><tbody>${maxRows}</tbody></table></div><div class="rk237-total"><b>경로 총소모</b> · ${rkClFallbackCostHtml254(mc)}</div></details>`;
}

function rkDetailRoute237(h,o,e,cfg){
 const reg=((o.make?.region?.length ? o.make.region : e._make_region)||[]).map(x=>`${propLabel218(x.prop)} ${formatPropValue(x.prop,x.value)}`).join(' · ')||'없음',sp=(e.specials||e._make_special||[]).map(x=>`${propLabel218(x.prop)} ${formatPropValue(x.prop,x.value)}`).join(' · ')||'없음';
 let initial='';
 if(o.uniqueSpecialCtx){
   const mats=specialMaterialsForEquip(e);
   if(mats.length){
     if(!o._rkInitialSpecial250||!mats.some(x=>Number(x.id)===Number(o._rkInitialSpecial250))){const d=rkPreferredUniqueSpecial250(o.uniqueSpecialCtx,e,mats);o._rkInitialSpecial250=d?Number(d.id):Number(mats[0].id)}
     const mat=mats.find(x=>Number(x.id)===Number(o._rkInitialSpecial250))||mats[0];
     const r=rkUniqueInitialSpecial250(o.uniqueSpecialCtx.cfg,o.uniqueSpecialCtx.paper,o.uniqueSpecialCtx.npc,o.uniqueSpecialCtx.rowIndex,mat);
     const val=r?`${esc(propLabel218(r.prop))} ${esc(formatPropValue(r.prop,r.value))}`:'계산 불가';
     initial=`<div class="rb-card233 rk-initial-special250"><div class="field233"><b>초기 특수재료 옵션</b></div><div class="chips" id="dinitialsp250"></div><div class="special-prop226 rk-initial-special-value250"><b>${esc(mat.name||mat.id)}</b> · ${val}${r?` · 배율 ${r.factor}%`:''}</div></div>`;
   }
 }
 h.innerHTML=`<div class="rb-card233"><div class="field233"><b>현재 장비</b></div><div class="rrows233"><p>일반 옵션　${(e.exts||[]).map(x=>`${esc(propLabel218(x.prop))} ${esc(formatPropValue(x.prop,x.value))}`).join(' · ')||'없음'}</p><p class="region-prop226">지역 부가　${esc(reg)}</p><p class="special-prop226">현재 추가재료　${esc(sp)}</p>${o.make?`<p>제작　${esc(o.rt?.npc?.place||o.rt?.npc?.name||'')} · ${o.make.index}번째</p>`:''}</div></div>${initial}`;
 const chipHost=h.querySelector('#dinitialsp250');
 if(chipHost){const mats=specialMaterialsForEquip(e);chips(chipHost,mats.map(x=>({v:x.id,n:x.name||String(x.id)})),v=>Number(v)===Number(o._rkInitialSpecial250),v=>{o._rkInitialSpecial250=Number(v);rkDetailRoute237(h,o,e,cfg)})}
}
function rkSearchXlHitRow272(o,prop,bcfg){
 if(!o?.xl||!prop)return'';
 const finalEq=o.xl.equip||o.equip||{}, total=(finalEq.exts||[]).filter(x=>x?.prop===prop).reduce((a,x)=>a+Number(x.value||0),0);
 const flags=o.xl.flags||[],items=o.xl.items||[];let cum=0,steps=[];
 for(let i=0;i<items.length;i++){
   const it=items[i]||{};cum+=Number(it.cost_mult||1);
   if(flags[i]){
     const np=it.prop||{},p=np.prop||it.new_prop?.prop||it.newProp?.prop||'';
     const v=np.value??it.new_prop?.value??it.newProp?.value??0;
     steps.push(`${it.index||i+1}번째 · ${it.slot||''}번 슬롯 · ${propLabel218(p)} ${formatPropValue(p,v)} 보존 · 누적 ${cum} 연금니`);
   }
 }
 const mud=Number(o.xl.mud||cum||0),g=rkRefineGradeFromTotal256(bcfg,prop,total),badge=`<span class="rk-grade256 is-${g.key}"><b>${g.label}</b><small>${g.rounded}%</small></span>`;
 return `<tr class="search-hit272"><td>달성 · 검색 결과</td><td>${mud}</td><td>${esc(formatPropValue(prop,total))} ${badge}</td><td>${steps.map(esc).join('<br>')||'정련 없음'}</td></tr>`;
}
function rkXlReview360(eq,chosen){
 const flags=new Set((chosen||[]).map(Number)),seq=rkXilianSequence233(eq,1000),cfg=EQUIP_DATA.equipment[String(eq.id)]||{},marks=new Set((eq.xilian_marks||[]).map(Number)),current=(eq.exts||[]).map(x=>x?{...x}:null);
 const last=flags.size?Math.max(...flags):0,display=[],items=[];let spent=0;
 for(const x of seq){
  const mult=[1,2,4,8][Math.min(3,marks.size)]||8;
  const actual=rkXilianValue233(Number(cfg.exts?.[x.prop]?.[0]||0),x.prop,x.pct,x.slot,rkXilianMudPct233(Number(eq.XLLevel||0)+spent));
  const accepted=flags.has(x.at);
  display.push({...x,actual,mult,accepted,spentAfter:spent+mult});
  items.push({index:x.at,slot:x.slot,cost_mult:mult,prop:{prop:x.prop,value:actual},accepted});
  if(accepted){current[x.slot-1]={prop:x.prop,value:actual};marks.add(x.slot)}
  spent+=mult;
 }
 const costs=last?sumXilianCosts(eq,items,last-1):{},totalMud=Number(costs['연금니']||0);
 return{display,items,costs,totalMud,last,current,selected:flags.size};
}
function rkPaintXl237(h,o,e,cfg){
 const baseEq=rkAscendForRefine218(e),bcfg=EQUIP_DATA.equipment[String(baseEq.id)]||cfg,props=RK_XL_PROP_ORDER233.filter(p=>bcfg.exts&&bcfg.exts[p]);
 if(o._rkXlProp!==null&&o._rkXlProp!==undefined&&!props.includes(o._rkXlProp))o._rkXlProp=null;
 const prop=o._rkXlProp??null;
 const review=rkXlReview360(baseEq,o._rkXlChosen360||[]);
 const priorSearchCost=h?.previousElementSibling;if(priorSearchCost?.classList?.contains('search-path271'))priorSearchCost.hidden=review.selected>0;
 let rows=[];
 if(RK237.mode==='all') rows=rkXlPlanRows237(baseEq,prop);
 else if(prop) rows=rkXlPlanRows237(baseEq,prop);
 let body='';
 if(RK237.mode==='all'){
   body=rows.map(z=>{const x=z.raw,d=review.display[x.at-1];return `<tr><td><label><input type="checkbox" data-rkxl-check="${x.at}" ${d?.accepted?'checked':''}> ${x.at}</label></td><td>${x.slot}</td><td>${esc(propLabel218(x.prop))}</td><td><b>${esc(formatPropValue(x.prop,d?.actual??x.value))}</b> <small>(${esc(formatPropValue(x.prop,x.maxValue))})</small></td><td>${x.pct}%</td></tr>`}).join('')||'<tr><td colspan="5">해당 슬롯·옵션 결과가 없습니다.</td></tr>';
 }else if(!prop){
   if(RK237.mode==='budget'){
     const cacheKey=String(baseEq.CZSeed)+'|'+String(baseEq.XLLevel)+'|'+RK237.xlMud+'|'+JSON.stringify(baseEq.exts||[]);
     let data=o._rkBudgetAll360?.key===cacheKey?o._rkBudgetAll360.data:null;
     if(!data){
       data=props.map(p=>{
         const c=rkXlCurve237(baseEq,p,RK237.xlMud,1000);
         const best=c?.front?.filter(x=>x.mud<=RK237.xlMud).reduce((prev,x)=>!prev||x.total>prev.total?x:prev,null);
         return {prop:p,best};
       });
       o._rkBudgetAll360={key:cacheKey,data};
     }
     // Apply exactly the same theoretical-max/grade thresholds as the
     // CP-value view. Never derive a grade from the budget percentage.
     body=data.map(({prop:p,best})=>{
       if(!best)return '<tr><td>'+esc(propLabel218(p))+'</td><td colspan="3">해당 예산 내 결과 없음</td></tr>';
       const g=rkRefineGradeFromTotal256(bcfg,p,best.total);
       const badge=g.max>0?'<span class="rk-grade256 is-'+g.key+'"><b>'+g.label+'</b><small>'+g.rounded+'%</small></span>':'';
       return '<tr><td>'+esc(propLabel218(p))+'</td><td>'+best.mud+'</td><td><b>'+esc(formatPropValue(p,best.total))+'</b> '+badge+'</td><td>'+
       (best.steps.map(t=>t.at+'번째 · '+t.slot+'번 슬롯 · '+esc(propLabel218(t.prop))+' '+esc(formatPropValue(t.prop,t.v))+' · '+t.mud+' 연금니').join('<br>')||'정련 없음')+'</td></tr>';
     }).join('');
   }else body='<tr><td colspan="4">계산할 옵션을 하나 선택하세요.</td></tr>';
 }else{
   if(RK237.mode==='hit'&&o?.xl){
     body=rkSearchXlHitRow272(o,prop,bcfg);
   }else{
     body=rows.filter(Boolean).map((p,i)=>{const g=rkRefineGradeFromTotal256(bcfg,prop,p.total),badge=`<span class="rk-grade256 is-${g.key}"><b>${g.label}</b><small>${g.rounded}%</small></span>`;return `<tr><td>${RK237.mode==='cp'?`제 ${i+1}단계`:RK237.mode==='budget'?'예산 내 최고':RK237.mode==='top'?'최고':'달성'}</td><td>${p.mud}</td><td>${esc(formatPropValue(prop,p.total))} ${badge}</td><td>${p.steps.map(s=>`${s.at}번째 · ${s.slot}번 슬롯 · ${esc(propLabel218(s.prop))} ${esc(formatPropValue(s.prop,s.v))} · ${s.mud} 연금니`).join('<br>')||'정련 없음'}</td></tr>`}).join('');
   }
 }
 const current=(baseEq.exts||[]).map((x,i)=>`<div class="rk240-slot"><b>${i+1}번 슬롯</b>${esc(propLabel218(x.prop))} ${esc(formatPropValue(x.prop,x.value))}${(baseEq.xilian_marks||[]).map(Number).includes(i+1)?' · 보존':''}</div>`).join('')||'<div class="rk240-slot">현재 옵션 없음</div>';
 h.innerHTML=` <div class="rk240-current-slots">${current}</div>
 <div class="rk237-groups"><div class="picker237"><b>옵션</b><div class="chips" id="dxlp"></div></div>${RK237.mode==='all'?`<label class="picker237"><b>정련 슬롯</b><select class="rinput" id="dxslot"><option value="0" ${RK237.xlSlot===0?'selected':''}>옵션 1·2·3 전체</option>${[1,2,3].map(v=>`<option value="${v}" ${RK237.xlSlot===v?'selected':''}>옵션 ${v}</option>`).join('')}</select></label>`:''}<div class="picker237"><b>보기</b><div class="chips" id="dxlm"></div></div><label class="picker237"><b>연금니 예산</b><input class="rinput" id="dxmud" type="number" min="1" max="1000" value="${RK237.xlMud}"></label></div>
  ${RK237.mode==='all'?`<div class="note218" role="status"><b>직접 선택 ${review.selected}개</b> · ${esc(formatXilianCostText(review.costs))} · ${review.totalMud>RK237.xlMud?'연금니 예산 초과':'연금니 예산 내'}<p>선택 후 옵션: ${review.current.map((x,i)=>x?`${i+1}. ${esc(propLabel218(x.prop))} ${esc(formatPropValue(x.prop,x.value))}`:'—').join(' · ')}</p></div>`:''}<div class="scroll218"><table class="tbl218 detail-table218"><thead><tr>${RK237.mode==='all'?'<th>#</th><th>슬롯</th><th>옵션</th><th>실제 수치 (최대)</th><th>비율</th>':'<th>구분</th><th>총 연금니</th><th>완성 수치</th><th>어떻게 정련</th>'}</tr></thead><tbody>${body}</tbody></table></div>`;
 const picks=[{v:'__all__',n:'전체 옵션'}].concat(props.map(p=>({v:p,n:propLabel218(p)})));
 chips(h.querySelector('#dxlp'),picks,v=>(v==='__all__'?prop===null:v===prop),v=>{o._rkXlProp=v==='__all__'?null:v;if(RK237.mode!=='all'&&RK237.mode!=='budget'&&o._rkXlProp===null)RK237.mode='all';rkPaintXl237(h,o,e,cfg)});
 chips(h.querySelector('#dxlm'),[['hit','달성'],['cp','CP값'],['budget','예산 내 최고'],['top','최고'],['all','전체']].map(x=>({v:x[0],n:x[1]})),v=>RK237.mode===v,v=>{RK237.mode=v;if(v!=='all'&&v!=='budget'&&!o._rkXlProp)o._rkXlProp=props[0]||null;if(v==='budget'){o._rkXlProp=null;RK237.xlSlot=0}rkPaintXl237(h,o,e,cfg)});
 const slotPicker=h.querySelector('#dxslot');if(slotPicker)slotPicker.onchange=x=>{RK237.xlSlot=Math.max(0,Math.min(3,Number(x.target.value)||0));rkPaintXl237(h,o,e,cfg)};
 h.querySelector('#dxmud').onchange=x=>{RK237.xlMud=Math.max(1,Math.min(1000,+x.target.value||500));rkPaintXl237(h,o,e,cfg)};
 h.querySelectorAll('[data-rkxl-check]').forEach(el=>el.onchange=()=>{const scroll=h.querySelector('.scroll218'),prev=scroll?.scrollTop||0,at=Number(el.dataset.rkxlCheck),chosen=new Set(o._rkXlChosen360||[]);if(el.checked)chosen.add(at);else chosen.delete(at);o._rkXlChosen360=[...chosen].sort((a,b)=>a-b);rkPaintXl237(h,o,e,cfg);const next=h.querySelector('.scroll218');if(next)next.scrollTop=prev});
}
function rkPreferredMjMaterial242(o,e,pairs){
 let dz=Number(o?.rt?.p?.paper?.dz_mat??o?.recipe?.dz_mat??o?.paper?.dz_mat??0);
 if(!dz){const ps=Object.values(EQUIP_DATA.papers||{}).filter(p=>Number(p.dz_equip)===Number(e.id)&&[3025,3035].includes(Number(p.dz_mat)));if(ps.length===1)dz=Number(ps[0].dz_mat)}
 const typ=Number(e?.typ??e?.type??EQUIP_DATA.equipment?.[String(e?.id)]?.type??0);
 let want=0;
 if(dz===3025) want=2021;                    // 자금: 용골
 else if(dz===3035 && typ===7) want=6884;    // 오루 내갑/갑옷: 불각
 else if(dz===3035 && (typ===5||typ===6)) want=2023; // 오루 허리띠/아대: 자옥수
 if(want){const hit=pairs.find(x=>Number(x.mat.id)===want);if(hit)return hit}
 return pairs[0]||null;
}
function rkPaintMj237(h,o,e,cfg){
 const mats=specialMaterialsForEquip(e),pairs=[];for(const m of mats)for(const p of specialMaterialProperties(m))pairs.push({prop:p.prop,mat:m});
 if(!pairs.length){h.innerHTML='<p class="note218">이 부위는 망정 가능한 추가재료 옵션이 없습니다.</p>';return}
 if(!o._rkMjKey||!pairs.some(x=>`${x.mat.id}|${x.prop}`===o._rkMjKey)){
   const sm=o?.mj?.mat&&o?.mj?.roll?pairs.find(x=>Number(x.mat.id)===Number(o.mj.mat.id)&&x.prop===o.mj.roll.prop):null;
   const d=sm||rkPreferredMjMaterial242(o,e,pairs);o._rkMjKey=d?`${d.mat.id}|${d.prop}`:`${pairs[0].mat.id}|${pairs[0].prop}`
 }
 const pick=pairs.find(x=>`${x.mat.id}|${x.prop}`===o._rkMjKey),needN=Number(o?.mj?.roll?.index||o?.mj?.attempts||0),displayN=Math.min(200,Math.max(RK237.mjN,needN||0));
 const mjEval=clone(e),madeId=Number(o?.make?.equip_id||0),madeCfg=EQUIP_DATA.equipment[String(madeId)]||{},curCfg2=EQUIP_DATA.equipment[String(e?.id)]||{};
 if(Number(madeCfg.lv)===90&&Number(curCfg2.lv||e?.need_lv||0)>=100)mjEval._rkAscendedFrom=madeId;
 const runs=RK237.mjShowAll?rkMjSequence273(mjEval,pick.mat,displayN).map(x=>({...x,v:x.value})):rkMjRuns237(mjEval,pick.mat,pick.prop,displayN),lv=rkMjLevelInfo273(mjEval);
 const sr=(o?.mj&&Number(o.mj.mat?.id)===Number(pick.mat.id)&&o.mj.roll?.prop===pick.prop)?o.mj:null;
 const srRoll=sr?.roll,summary=sr?`<div class="rk237-total search-mj272"><b>달성 · 검색 결과</b> · #${Number(srRoll?.index||sr.attempts||0)} · ${esc(pick.mat.name||pick.mat.id)} · ${esc(propLabel218(srRoll?.prop||pick.prop))} <b>${esc(formatPropValue(srRoll?.prop||pick.prop,srRoll?.value||0))}</b> · 실제 소모 ${esc(mangCostSummary263(sr))}</div>`:'';
 const dual=lv.canAscend;
 const head=dual?'<th>몇 번째</th><th>누적 망정</th><th>재료</th><th>옵션</th><th>90급 수치</th><th>100급 수치</th><th>배율</th><th>품질</th><th>검색 경로</th>':'<th>몇 번째</th><th>누적 망정</th><th>재료</th><th>옵션</th><th>결과 수치</th><th>배율</th><th>품질</th><th>검색 경로</th>';
 const col=dual?9:8;
 const rows=runs.map(x=>{
   const hit=sr&&Number(srRoll?.index)===Number(x.at);
   const vals=dual?`<td>${esc(formatPropValue(x.prop,x.v90))}</td><td>${esc(formatPropValue(x.prop,x.v100))}</td>`:`<td>${esc(formatPropValue(x.prop,x.v))}</td>`;
   return `<tr${hit?' class="search-hit272"':''}><td>${x.at}</td><td>${x.stones}개</td><td>${esc(pick.mat.name||pick.mat.id)}</td><td>${esc(propLabel218(x.prop))}</td>${vals}<td>${x.pct}%</td><td>${['일반','양호','우수','희귀','최상'][x.q]||x.q}</td><td>${hit?'<b>달성 결과</b>':''}</td></tr>`
 }).join('');
 const note=dual?`<div class="note218">Roboking 방식 · 앞 회차는 ${lv.fromLv}급에서 회당 ${rkMjPerUse273(lv.fromLv)}개로 시퀀스를 밀고, 마지막 회차만 ${lv.toLv}급에서 ${rkMjPerUse273(lv.toLv)}개 사용 · 같은 회차라도 등급별 기준값이 달라 수치가 다를 수 있습니다.</div>`:'';
 h.innerHTML=`${summary}${note}<div class="rk237-groups"><div class="picker237"><b>재료·옵션</b><select class="rinput" id="dmjpick">${pairs.map(x=>`<option value="${x.mat.id}|${x.prop}"${`${x.mat.id}|${x.prop}`===o._rkMjKey?' selected':''}>${esc(x.mat.name||x.mat.id)} · ${esc(propLabel218(x.prop))}</option>`).join('')}</select></div><label class="picker237"><b>조회 회차</b><input class="rinput" id="dmjn" type="number" min="1" max="200" value="${displayN}"></label><label class="picker237"><b>모든 회차</b><input id="dmjall" type="checkbox" ${RK237.mjShowAll?'checked':''}> 낮은 수치·다른 옵션도 포함</label></div><div class="scroll218"><table class="tbl218 detail-table218"><thead><tr>${head}</tr></thead><tbody>${rows||`<tr><td colspan="${col}">선택 범위 안에 현재 값보다 높은 결과가 없습니다.</td></tr>`}</tbody></table></div>`;
 h.querySelector('#dmjpick').onchange=x=>{o._rkMjKey=x.target.value;rkPaintMj237(h,o,e,cfg)};
 h.querySelector('#dmjn').onchange=x=>{RK237.mjN=Math.max(1,Math.min(200,+x.target.value||20));rkPaintMj237(h,o,e,cfg)};
 h.querySelector('#dmjall').onchange=x=>{RK237.mjShowAll=x.target.checked;rkPaintMj237(h,o,e,cfg)}
}
function rkClPerfectMinCost259(e,cfg){
 const level0=Number(e.level||0),remain=Math.max(0,15-level0);if(!remain)return{ok:true,steps:[],attempts:0,stones:{},silver:0,rong:0,money:0,finalGain:Number(e.lv_prop||0)};
 let seed=Number(e.S||0);if(!Number.isSafeInteger(seed)||seed<1)return{ok:false,reason:'촉련 S가 없습니다.'};
 const moneyCost=c=>(RK_CL_PRICE237[c?.mat]||0)*Number(c?.num||0)+Number(c?.silver||0);
 const minAdvance=(lv)=>{let z=0;for(let L=lv+1;L<=15;L++){const c=rkCuilianCost233(cfg.lv,L);if(!c)return Infinity;z+=moneyCost(c)}return z};
 const better=(a,b)=>!a||b.money<a.money||(b.money===a.money&&(b.silver>a.silver?false:(b.silver<a.silver||b.rong<a.rong)));
 let states=new Map([[level0,{level:level0,money:0,silver:0,rong:0,stones:{},steps:[],gain:0}]]),best=null,roll=0;
 const MAX=100000;
 while(states.size&&roll<MAX){
  roll++;const d=rkWsel228(seed,[40,50,9,1]);seed=d.seed;const raw=d.index+1,nxt=new Map();
  for(const st of states.values()){
   if(st.level>=15){if(better(best,st))best=st;continue}
   const c=rkCuilianCost233(cfg.lv,st.level+1);if(!c)continue;const addMoney=moneyCost(c);
   const base={...st,money:st.money+addMoney,silver:st.silver+Number(c.silver||0),stones:{...st.stones,[c.mat]:(st.stones[c.mat]||0)+Number(c.num||0)}};
   const oldSkip=nxt.get(st.level);if(better(oldSkip,base))nxt.set(st.level,base);
   if(raw===4||raw===3){const next=st.level+1,g=rkCuilianGain233(4,next),rongUsed=raw===3?next:0,ns={...base,level:next,gain:st.gain+g,rong:st.rong+rongUsed,steps:st.steps.concat({roll,level:next,raw,shown:4,rongs:rongUsed,cost:c,gain:g})};if(next===15){if(better(best,ns))best=ns}else{const old=nxt.get(next);if(better(old,ns))nxt.set(next,ns)}}
  }
  states=nxt;
  if(best){let lb=Infinity;for(const st of states.values())lb=Math.min(lb,st.money+minAdvance(st.level));if(lb>=best.money)break}
 }
 if(!best)return{ok:false,reason:`${MAX.toLocaleString()}회 탐색에서 완벽 +15 경로를 확정하지 못했습니다.`};
 return{ok:true,steps:best.steps,attempts:best.steps.length?best.steps[best.steps.length-1].roll:0,stones:best.stones,silver:best.silver,rong:best.rong,money:best.money,gain:best.gain,finalGain:Number(e.lv_prop||0)+best.gain};
}
function rkClPerfectMinHtml259(e,cfg){const p=rkClPerfectMinCost259(e,cfg),grades=['','일반','양호','우수','완벽'];if(!p.ok)return `<p class="note218">${esc(p.reason||'최소 소모 경로를 찾지 못했습니다.')}</p>`;const rows=(p.steps||[]).map(x=>`<tr><td>${x.roll}</td><td>+${x.level}</td><td class="clg4">${x.raw===3?'우수 → 완벽':'완벽'}</td><td>${x.rongs?'사용':''}</td><td>${esc(EQUIP_DATA.itemNames?.[String(x.cost.mat)]||x.cost.mat)} ${x.cost.num} · ${moneyText271(x.cost.silver)}</td></tr>`).join('');return `<div class="rk237-total"><b>완벽 최소 소모</b> · 마지막 수락 ${p.attempts}회차 · 촉련도 <b>${(p.finalGain/2).toFixed(1).replace(/\\.0$/,'')}%</b> / 실제 가산 <b>${(p.finalGain/10).toFixed(1).replace(/\\.0$/,'')}%</b><br>${rkClFallbackCostHtml254({attempts:p.attempts,stones:p.stones,silver:p.silver,rong:p.rong})}</div><div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>몇 번째</th><th>단계</th><th>결과</th><th>용화제</th><th>단계 비용</th></tr></thead><tbody>${rows}</tbody></table></div>`}
function rkPaintCl237(h,o,e,cfg){
 const remain=15-Number(e.level||0);if(remain<=0){h.innerHTML='<p class="note218">이미 +15 촉련입니다.</p>';return}
 const grades=['','일반','양호','우수','완벽'],wikiTotals={1:57.5,2:67.5,3:78,4:100};
 let body='';
 if(RK237.clCostMode){body=rkClPerfectMinHtml259(e,cfg)}
 else if(RK237.clMode==='all'){
   const seq=rkClSeq237(e.S,Math.max(remain,RK237.clScan));
   body=`<p class="note218">앞 ${seq.length}회 · 일반 ${seq.filter(x=>x===1).length} · 양호 ${seq.filter(x=>x===2).length} · 우수 ${seq.filter(x=>x===3).length} · 완벽 ${seq.filter(x=>x===4).length}</p><div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>몇 번째</th><th>품질</th></tr></thead><tbody>${seq.map((g,i)=>`<tr><td>${i+1}</td><td class="clg${g}">${grades[g]}</td></tr>`).join('')}</tbody></table></div>`;
 }else{
   const p=rkClPlan237(e,cfg);
   if(!p?.ok){body=`<p class="note218">${esc(p?.reason||'계획을 만들 수 없습니다.')}</p>${rkClFallbackHtml252(e,cfg)}`}
   else{
     const accepted=p.steps.filter(x=>x.level);
     const rows=accepted.map(x=>`<tr><td>${x.roll}</td><td>+${x.level}</td><td class="clg${x.shown}">${grades[x.grade]}${x.rongs?` → ${grades[x.shown]}`:''}</td><td>${x.rongs||''}</td><td>+${(x.gain/2).toFixed(1).replace(/\.0$/,'')}% / 실제 +${(x.gain/10).toFixed(1).replace(/\.0$/,'')}%</td><td>${x.cost?`${esc(EQUIP_DATA.itemNames?.[String(x.cost.mat)]||x.cost.mat)} ${x.cost.num} · ${moneyText271(x.cost.silver)}`:''}</td></tr>`).join('');
     const finalPct=(p.finalGain/2), addPct=(p.gain/2), finalStat=(p.finalGain/10), addStat=(p.gain/10);
     body=`<div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>몇 번째</th><th>단계</th><th>품질</th><th>용화제</th><th>촉련도 / 실제 가산</th><th>비용</th></tr></thead><tbody>${rows}</tbody></table></div><div class="rk237-total"><b>합계</b> · 시도 ${p.rolls}회 / 수락 ${accepted.length}회 · 최종 촉련도 <b>${finalPct.toFixed(1).replace(/\.0$/,'')}%</b> (이번 경로 +${addPct.toFixed(1).replace(/\.0$/,'')}%) · 실제 스펙 가산 <b>${finalStat.toFixed(1).replace(/\.0$/,'')}%</b> (이번 경로 +${addStat.toFixed(1).replace(/\.0$/,'')}%) · 촉련석 ${Object.entries(p.stones||{}).map(([id,n])=>`${esc(EQUIP_DATA.itemNames?.[String(id)]||id)} ${n}개`).join(' · ')||'0개'} · 용화제 ${p.rong}개 · 은전 ${moneyText271(p.silver)}</div>`;
   }
 }
 const currentPct=(Number(e.lv_prop||0)/2).toFixed(1).replace(/\.0$/,''), currentStat=(Number(e.lv_prop||0)/10).toFixed(1).replace(/\.0$/,'');
 const origin=o?.make?.pity?Number(o.make.pity_order||1)+'천장':o?.make?.index?'일반 제작 '+Number(o.make.index)+'회차':'보유 장비';
 const checkText='<p class="note218">촉련 계산 기준 · '+esc(origin)+' · '+Number(cfg.lv||e.need_lv||0)+'급 · 제작 원본 시드 '+Number(e.S||0).toLocaleString('ko-KR')+'</p>';
 h.innerHTML=`<div class="rk237-groups"><div class="picker237"><b>찾기 기준</b><div class="chips" id="dclmode"></div></div><label class="picker237"><b>앞 몇 회</b><input class="rinput" id="dclscan" type="number" min="${remain}" max="1000" value="${RK237.clScan}"></label><div class="picker237"><b>완벽 최적화</b><button type="button" class="rbtn${RK237.clCostMode?' primary':''}" id="dclmin259">최소 소모</button></div>${RK237.clMode==='percent'&&!RK237.clCostMode?`<label class="picker237"><b>목표 최종 촉련도</b><input class="rinput" id="dclpct" type="number" min="${currentPct}" max="100" step="0.5" value="${RK237.clTargetPct}"><span>%</span></label>`:''}</div>
 ${body}${checkText}`;
 const modes=[{v:'q1',n:'보통 이상'},{v:'q2',n:'양호 이상'},{v:'q3',n:'우수 이상'},{v:'q4',n:'완벽'},{v:'percent',n:'목표 %'},{v:'all',n:'전체 시퀀스'}];
 chips(h.querySelector('#dclmode'),modes,v=>v==='all'?RK237.clMode==='all':v==='percent'?RK237.clMode==='percent':RK237.clMode==='quality'&&RK237.clMinGrade===Number(v.slice(1)),v=>{RK237.clCostMode=false;if(v==='all')RK237.clMode='all';else if(v==='percent')RK237.clMode='percent';else{RK237.clMode='quality';RK237.clMinGrade=Number(v.slice(1));RK237.clTargetPct=wikiTotals[RK237.clMinGrade]}rkPaintCl237(h,o,e,cfg)});
 const minBtn=h.querySelector('#dclmin259');if(minBtn)minBtn.onclick=()=>{RK237.clCostMode=!RK237.clCostMode;if(RK237.clCostMode){RK237.clMode='quality';RK237.clMinGrade=4;RK237.clTargetPct=100}rkPaintCl237(h,o,e,cfg)};
 h.querySelector('#dclscan').onchange=x=>{RK237.clScan=Math.max(remain,Math.min(1000,+x.target.value||100));rkPaintCl237(h,o,e,cfg)};
 const pct=h.querySelector('#dclpct');if(pct)pct.onchange=x=>{RK237.clTargetPct=Math.max(Number(currentPct),Math.min(100,Math.round((+x.target.value||78)*2)/2));rkPaintCl237(h,o,e,cfg)};
}

function searchPenInfo270(o){
 const e=o?.equip||o,cfg=EQUIP_DATA.equipment[String(e?.id)]||{};
 const total=(e?.exts||[]).filter(x=>x?.prop==='def_ign').reduce((s,x)=>s+Number(x.value||0),0);
 if(total<=0)return'';
 const g=rkRefineGradeFromTotal256(cfg,'def_ign',total);
 return `<div class="rk-grade-row256 search-pen270"><span class="rk-grade-line256"><b>관통 합 ${esc(formatPropValue('def_ign',total))}</b> <span class="rk-grade256 is-${g.key}"><b>${g.label}</b><small>${g.rounded}%</small></span></span></div>`;
}
function searchXlPanel270(h,o){
 const xl=o?.xl;
 if(!xl){h.innerHTML='<p class="note218">이 검색 결과에는 정련 경로가 없습니다.</p>';return}
 const base=clone(xl.base||rkAscendForRefine218(virtualFromMake(o.make,o.rt?.p?.selectId)));
 const items=xl.items||[],flags=Array.isArray(xl.flags)?xl.flags:[];
 const stop=Number.isInteger(xl.stopIndex)?xl.stopIndex:(flags.length?flags.length-1:items.length-1);
 const rows=items.slice(0,Math.max(0,stop+1));
 const accepted=[];
 rows.forEach((x,i)=>{if(flags[i])accepted.push({x,i})});
 const cost=xlCostSummary263(xl)||'소모 없음';
 const finalEq=xl.equip||o.equip||base;
 const finalExts=(finalEq.exts||[]).map((x,i)=>`${i+1}. ${propLabel218(x.prop)} +${formatPropValue(x.prop,x.value)}`).join(' · ')||'—';
 h.innerHTML=`<div class="mini"><b>검색에서 사용한 정련 경로</b><div class="meta">실제 소모 ${esc(cost)} · 보존 ${accepted.length}회 · 마지막 계산 #${Math.max(0,stop+1)}</div><div class="props">${esc(finalExts)}</div></div>
 <div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>보존</th><th>#</th><th>슬롯</th><th>기존 옵션 → 새 옵션</th><th>비용 배수</th><th>정련 단계</th></tr></thead><tbody>${rows.map((x,i)=>{const old=x.old_prop?`${propLabel218(x.old_prop.prop)} +${formatPropValue(x.old_prop.prop,x.old_prop.value)}`:'—';const np=x.prop?`${propLabel218(x.prop.prop)} +${formatPropValue(x.prop.prop,x.prop.value)}`:'—';return `<tr class="${flags[i]?'row-keep':''}"><td>${flags[i]?'<span class="tag ok">보존</span>':'—'}</td><td>${x.index||i+1}</td><td>슬롯 ${x.slot||''}</td><td>${esc(old)} → <b>${esc(np)}</b></td><td>×${x.cost_mult||1}</td><td>${x.xl_level_before??''} → ${x.xl_level??''}</td></tr>`}).join('')}</tbody></table></div>`;
}
function searchMjPanel270(h,o){
 const mj=o?.mj;
 if(!mj){h.innerHTML='<p class="note218">이 검색 결과에는 망정 경로가 없습니다.</p>';return}
 const mat=mj.mat||{},seq=mj.seq||[],chosen=Number(mj.roll?.index||mj.attempts||0),cost=mangCostSummary263(mj)||'—';
 const maxN=Math.max(chosen,Math.min(seq.length,Math.max(20,chosen+5)));
 const rows=seq.slice(0,maxN);
 h.innerHTML=`<div class="mini"><b>검색에서 사용한 망정 경로</b><div class="meta">실제 소모 ${esc(cost)} · 선택 결과 #${chosen} · 특수재료 ${esc(mat.name||mat.id||'—')}</div></div>
 <div class="scroll218"><table class="tbl218 detail-table218"><thead><tr><th>#</th><th>특수재료</th><th>옵션</th><th>값</th><th>검색 결과</th></tr></thead><tbody>${rows.map((x,i)=>{const idx=Number(x.index||i+1);return `<tr class="${idx===chosen?'row-keep':''}"><td>${idx}</td><td>${esc(mat.name||mat.id||'')}</td><td class="special-prop226">${esc(propLabel218(x.prop))}</td><td class="special-prop226">${esc(formatPropValue(x.prop,x.value))}</td><td>${idx===chosen?'<span class="tag ok">선택 결과</span>':'—'}</td></tr>`}).join('')}</tbody></table></div>`;
}
function searchRoutePanel270(h,o){
 const cfg=o.cfg||EQUIP_DATA.equipment[String((o.equip||o)?.id)]||{};
 const route=`<div class="mini"><b>제작 경로</b><p class="meta">${esc(o.rt?.npc?.place||'')} · ${esc(o.rt?.npc?.name||'')}에서 「${esc(o.rt?.p?.paper?.name||o.rt?.p?.label||ename(cfg))}」 제작 시퀀스의 <b>#${o.make?.index||''}</b> 결과입니다.</p><div class="route"><span class="tag">제작 #${o.make?.index||''}</span>${o.xl?.flags?.some(Boolean)?`<span class="arrow218">→</span><span class="tag">정련 보존 ${o.xl.flags.filter(Boolean).length}</span>`:''}${o.mj?`<span class="arrow218">→</span><span class="tag">${esc(o.mj.mat?.name||'특수재료')} 망정 #${o.mj.roll?.index||o.mj.attempts||''}</span>`:''}</div></div>`;
 h.innerHTML=route+`<div class="mini"><b>검색 결과 실제 소모량</b><div class="meta">${esc(searchCostText269(o))}</div></div>`;
}
function showDetailTop233(obj,backView,initialTab){R.sel=obj;R.detailBack233=backView||R.view;R.detailTab=initialTab||'xl';const m=q('#rmain');m.innerHTML=`<button type="button" class="back218" id="dback233">← 이전 목록</button><div id="dtop233"></div>`;q('#dback233').onclick=()=>{const back=R.detailBack233||'find';window.__nangman350ActiveDetail=null;open(back);if(!window.__nangman350SuppressDetailEvent)onClose?.(back);if(back==='find'&&R.results.length){requestAnimationFrame(()=>requestAnimationFrame(()=>{const rr=q('#rresults');if(!rr)return;const localY=rr.getBoundingClientRect().top+window.scrollY;try{if(window.parent&&window.parent!==window&&window.frameElement){const frameY=window.frameElement.getBoundingClientRect().top+window.parent.scrollY;window.parent.scrollTo(0,Math.max(0,frameY+localY-12))}else{window.scrollTo(0,Math.max(0,localY-12))}}catch(_){rr.scrollIntoView({block:'start'})}}))}};paintDetail(q('#dtop233'),obj);window.scrollTo(0,0);
 if(!window.__nangman350SuppressDetailEvent){
  const eq=obj.equip||obj,token=(window.__nangman350TokenSeq=(window.__nangman350TokenSeq||0)+1);
  window.__nangman350ActiveDetail={token,obj,backView:R.detailBack233};
  const id=Number(eq?.id??eq?.ID);
  if(Number.isInteger(id)&&id>0)onOpen?.({ID:id,Color:Number(eq.color??eq.Color??0),OnlyID:eq.only_id??eq.OnlyID??0,__nangman350DetailToken:token});
 }
}
function paintDetail(h,obj){if(!h||!obj)return;const e=obj.equip||obj,cfg=EQUIP_DATA.equipment[String(e.id)]||{};const sc=obj.make&&obj.recipe?`<div class="mini search-cost270"><b>검색 결과 실제 소모량</b><div class="meta">${esc(searchCostText269(obj))}</div></div>`:'';const loc=obj.make&&obj.rt?`<div class="detail-region277"><b>${esc(routeDisplayName(obj.rt)||obj.rt?.npc?.place||obj.rt?.npc?.name||'')}</b> <span>· #${Number(obj.make?.index||0)}</span>${obj.make?.pity?` <span class="pity-badge239">${Number(obj.make.pity_order||1)}천장 · 별도 시드</span>`:''} </div>`:'';h.innerHTML=`<section class="rb-detail233">${rkDetailHead233(e,cfg)}${e._edsConditional?'<p class="note218">드랍 예측 장비 · 최초 옵션과 정련·망정은 예측값이며 촉련은 제공하지 않습니다.</p>':''}${loc}${obj.make&&obj.recipe?searchPenInfo270(obj):''}${sc}<div class="tabs218" id="dtabs"></div><div id="dpanel"></div></section>`;const isOrange=Number(e.color??e.Color??cfg.weapon_color)===5;const allowMj=!isOrange||supportsOrangeMangjing360(e);const tabs=[['route','장비'],...(isOrange?[]:[['xl','정련']]),...(allowMj?[['mj','망정']]:[])];if(!e._edsConditional&&[1,2,3,4].includes(Number(cfg.type||e.typ)))tabs.push(['cl','촉련']);if(e._edsConditional&&R.detailTab==='cl')R.detailTab='xl';if(isOrange&&R.detailTab==='xl'||!allowMj&&R.detailTab==='mj')R.detailTab='route';chips(h.querySelector('#dtabs'),tabs.map(x=>({v:x[0],n:x[1]})),v=>R.detailTab===v,v=>{R.detailTab=v;paintDetail(h,obj)});paintDetailPanel(h.querySelector('#dpanel'),obj,R.detailTab)}
function moneyText271(wen){const n=Math.max(0,Math.floor(Number(wen)||0)),ny=Math.floor(n/1000),pn=n%1000;return `${ny?ny.toLocaleString('ko-KR')+'냥 ':''}${pn||!ny?pn.toLocaleString('ko-KR')+'푼':''}`.trim()}
/* 기존 장비 페이지 전체의 은전 표기에도 동일한 냥/푼 단위를 사용한다. */
formatSilver=moneyText271;
function searchPathBanner271(o,tab){
 const bits=[];
 if(tab==='route')bits.push(`제작 #${Number(o?.make?.index||0)}`);
 if(tab==='xl'&&o?.xl){const f=o.xl.flags||[],it=o.xl.items||[],ks=[];for(let i=0;i<f.length;i++)if(f[i])ks.push(`#${it[i]?.index||i+1} ${it[i]?.slot?it[i].slot+'번 슬롯':''}`.trim());bits.push(`정련 ${ks.length?ks.join(' → '):'보존 없음'}`)}
 if(tab==='mj'&&o?.mj)bits.push(`${o.mj.mat?.name||'특수재료'} · #${Number(o.mj.roll?.index||o.mj.attempts||0)}`);
 const cost=tab==='xl'?(xlCostSummary263(o?.xl)||'소모 없음'):tab==='mj'?(mangCostSummary263(o?.mj)||'소모 없음'):searchCostText269(o);
 return `<div class="mini search-path271"><b>검색 결과 경로</b><div class="meta">${esc(bits.join(' · ')||'검색 결과')}</div><div class="meta"><b>실제 소모</b> ${esc(cost)}</div></div>`
}
// Single cuilian input used by finder, auto simulation and regional crafting.
// In particular, a pity result must retain its actual generated S, not a
// simulated ordinary-craft index. Refinement/mangjing data is not rewritten.
function rkCraftStrongInput360(o){
 const provided=o?.equip||o,make=o?.make;
 if(!make||!o?.rt?.p?.selectId)return provided;
 let original;
 try{original=virtualFromMake(make,o.rt.p.selectId)}catch(error){
   console.warn('촉련 제작 원본 복원 실패',error);return provided;
 }
 if(!Number.isSafeInteger(Number(make.S))||Number(make.S)<1){
   console.warn('촉련 제작 시드가 유효하지 않습니다',make.index);return provided;
 }
 // Use the exact RNG output carried by the clicked result (including pity
 // and any special-material RNG), never derive S from displayed row numbers.
 original.S=Number(make.S);
 if(o?.recipe){
   // Finder's 90-grade results remain 90; 100-grade targets and auto
   // results use the same upgraded input as the actual simulation.
   const desired=Number((EQUIP_DATA.equipment[String(provided.id)]||{}).lv||provided.need_lv||0);
   if(desired>=100)original=rkAscendForRefine218(original);
 }else{
   // Region's predicted equipment is the original craft. Use the same
   // upgraded stage as the automatic simulator for its cuilian cost table.
   original=rkAscendForRefine218(original);
 }
 if(Number(provided.S||0)!==Number(original.S)){
   console.warn('장비 상세 촉련 시드 불일치 - 제작 결과 시드로 복원',{
     item:Number(make.equip_id),round:Number(make.index),
     pity:!!make.pity,found:Number(provided.S||0),original:original.S
   });
 }
 return original;
}
function paintDetailPanel(h,o,tab){
 const e=o.equip||o,cfg=EQUIP_DATA.equipment[String(e.id)]||{},isSearch=!!(o?.make&&o?.recipe);
 if(e._edsConditional&&tab==='cl'){h.innerHTML='<p class="note218">실제 획득 후 촉련을 예측할 수 있습니다.</p>';return;}
 if(tab==='xl'&&Number(e.color??e.Color??cfg.weapon_color)===5){h.innerHTML='<p class="note218">주황 유일장비는 정련할 수 없습니다. 망정과 무기 촉련을 이용하세요.</p>';return}
 if(tab==='mj'&&Number(e.color??e.Color??cfg.weapon_color)===5&&!supportsOrangeMangjing360(e)){h.innerHTML='<p class="note218">망정할 수 없는 장비입니다.</p>';return}
 if(isSearch){
   h.innerHTML=searchPathBanner271(o,tab)+'<div class="search-standard271"></div>';
   const p=h.querySelector('.search-standard271');
   if(tab==='route')return rkDetailRoute237(p,o,e,cfg);
   if(tab==='xl'){
     let xlBase=null;
     try{
       if(o?.make&&o?.rt?.p?.selectId) xlBase=rkAscendForRefine218(virtualFromMake(o.make,o.rt.p.selectId));
     }catch(_){}
     if(!xlBase) xlBase=clone(o?.xl?.base||e);
     return rkPaintXl237(p,o,xlBase,EQUIP_DATA.equipment[String(xlBase.id)]||cfg);
   }
   if(tab==='mj'){
     const mjBase=clone(o?.xl?.equip||o?.mj?.base||e);if(o?.mj&&!o?.xl){mjBase.specials=[];mjBase._make_special=[]}return rkPaintMj237(p,o,mjBase,EQUIP_DATA.equipment[String(mjBase.id)]||cfg);
   }
   if(tab==='cl'){const cl=rkCraftStrongInput360(o);return rkPaintCl237(p,o,cl,EQUIP_DATA.equipment[String(cl.id)]||cfg)}
 }
 if(tab==='route')return rkDetailRoute237(h,o,e,cfg);if(tab==='xl'){const base=o?.xl?.base||e;return rkPaintXl237(h,o,base,EQUIP_DATA.equipment[String(base.id)]||cfg)}if(tab==='mj')return rkPaintMj237(h,o,e,cfg);if(tab==='cl'){const cl=rkCraftStrongInput360(o);return rkPaintCl237(h,o,cl,EQUIP_DATA.equipment[String(cl.id)]||cfg)}
}
window.rkMakePreviewNative233=rkMakePreviewNative233;window.rkXilianPlanNative233=rkXilianPlanNative233;window.rkStrongPreviewNative233=rkStrongPreviewNative233;
/* result/owned/region all enter the same top detail page */
function eqPageBounds(page,total,size){const pages=Math.max(1,Math.ceil(total/size));page=Math.max(1,Math.min(pages,Number(page)||1));return {page,pages,from:(page-1)*size,to:Math.min(page*size,total),total};}
function eqPageNav(p,kind){return `<div class="eq-pager" aria-label="결과 페이지"><button type="button" class="rbtn" data-eq-page="${kind}:prev" ${p.page===1?'disabled':''}>이전</button><span>${p.page} / ${p.pages} 페이지<small>${p.total.toLocaleString('ko-KR')}개 중 ${p.total?p.from+1:0}–${p.to}</small></span><button type="button" class="rbtn" data-eq-page="${kind}:next" ${p.page===p.pages?'disabled':''}>다음</button></div>`;}
function paintResults(){const h=q('#rresults');if(!h)return;if(!R.results.length){h.innerHTML='';return}const p=eqPageBounds(R.findPage,R.results.length,15);R.findPage=p.page;h.innerHTML=`<section class="box218 eq-results"><h3 class="eq-results-title">검색 결과 <span>${p.total.toLocaleString('ko-KR')}개</span></h3><div class="bbody results">${R.results.slice(p.from,p.to).map((x,i)=>resultHtml(x,p.from+i)).join('')}</div>${eqPageNav(p,'find')}</section>`;qa('[data-ri]',h).forEach(x=>{x.setAttribute('role','button');x.tabIndex=0;const open=()=>showDetailTop233(R.results[+x.dataset.ri],'find');x.onclick=open;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}});qa('[data-eq-page]',h).forEach(x=>x.onclick=()=>{R.findPage+=x.dataset.eqPage.endsWith('next')?1:-1;paintResults();h.scrollIntoView({block:'start'})});}
function paintLinghuFirstCraft360(h){
 const cfg=EQUIP_DATA.equipment['5021'],internal=EQUIP_DATA.papers['9243'];
 if(!cfg||!internal){h.innerHTML='<p class="note218">영호아대 제작 자료가 없습니다.</p>';return}
 const craftsmen=sortedCraftsmen().filter(n=>n.zhi===craftLine218(cfg.type)&&(n.tx||n.tx2));
 const ready=ensureRngLoaded(),entries=craftsmen.map(npc=>{
  const candidates=[];
  for(const field of ['tx','tx2']){
   const raw=npc[field];if(!raw)continue;
   const arr=Array.isArray(raw[0])?raw:[raw];
   for(const x of arr)if(Number(x[x.length-1])>0)candidates.push(propLabel218(x[0])+' '+formatPropValue(x[0],x.length>=4?Number(x[1])+Number(x[2])*10:Number(x[1])));
  }
  let predicted=null;
  if(ready)try{
   const opts={npc_id:Number(npc.id),select_id:9243,equip_id:5021,special_id:0,min_color:5,max_color:5};
   const item=rkMakePreviewNative233(opts,1).items?.[0];
   if(item)predicted=Array.isArray(item.region)?item.region:[];
  }catch(_){}
  return {npc,candidates,predicted};
 });
 h.innerHTML='<details class="box218" open><summary>영호아대 · 최초 제작 지역별 추가 옵션</summary><div class="bbody">'+
  '<p class="note218">최초 제작 1회 · 지역 추가 옵션</p>'+
  '<div class="ownedlist">'+entries.map(x=>{
   const status=x.predicted===null?'세이브를 불러와야 판정 가능':x.predicted.length?'지역 옵션 발생':'지역 옵션 없음';
   const props=x.predicted===null?x.candidates:x.predicted.map(z=>propLabel218(z.prop)+' '+formatPropValue(z.prop,z.value));
   return '<div class="res"><div class="resname">'+esc(routeDisplayName({npc:x.npc}))+'</div><div class="meta">'+status+'</div>'+
    (props.length?'<div class="props">'+props.map(esc).join(' · ')+'</div>':'')+'</div>';
  }).join('')+'</div></div></details>';
 const owned=R.owned.find(x=>Number(x.id??x.equip?.id)===5021);
 if(owned){const btn=E('button','rbtn','보유 영호아대 상세 · 망정');btn.type='button';btn.onclick=()=>showDetailTop233(owned,'unique','mj');h.append(btn)}
}
function paintOwnedDetailPage(m,e){showDetailTop233(e,'owned')}


/* auto-equip-v345 */
(function(){
 const A={lv:90,equipId:0,regionIds:[],filterRegionIds:[],prop:'',specialId:0,count:100,mud:500,mj:20,results:[],top:[],parentScroll:0,sortMode:'region',page:1};
 const $=s=>document.querySelector(s), esc339=s=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
 function configs339(){return Object.values(EQUIP_DATA.equipment||{}).filter(e=>[90,100].includes(Number(e.lv))&&craftRoutesForEquip218(Number(e.id)).length&&!isUniqueCraft(Number(e.id))).sort((a,b)=>Number(a.type)-Number(b.type)||String(ename(a)).localeCompare(String(ename(b)),'ko'))}
 function selectedCfg339(){return EQUIP_DATA.equipment?.[String(A.equipId)]||null}
 function allRoutes339(){const c=selectedCfg339();return c?craftRoutesForEquip218(Number(c.id)):[]}
 function routeKey339(rt){return String(Number(rt?.npc?.id||0))}
 function routeList339(){const rows=allRoutes339();if(!A.regionIds.length)return rows;const set=new Set(A.regionIds.map(String));return rows.filter(rt=>set.has(routeKey339(rt)))}
 function regionChoices339(){const out=[],seen=new Set();for(const rt of allRoutes339()){const id=routeKey339(rt);if(id==='0'||seen.has(id))continue;seen.add(id);out.push({id,name:routeDisplayName(rt),rt})}return out}
 function renderRegionPicks339(){
   const host=$('#a339regions');if(!host)return;
   const rows=regionChoices339(),valid=new Set(rows.map(x=>String(x.id)));A.regionIds=A.regionIds.map(String).filter(x=>valid.has(x));
   const allOn=!A.regionIds.length,sel=new Set(A.regionIds);
   host.innerHTML='<button type="button" class="all '+(allOn?'on':'')+'" aria-pressed="'+allOn+'" data-rid="all">전체 지역</button>'+rows.map(x=>{const on=sel.has(String(x.id));return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-rid="'+esc339(x.id)+'">'+(on?'✓ ':'')+esc339(x.name)+'</button>'}).join('');
   const summary=$('#a339regionSummary');if(summary)summary.innerHTML='<b>현재 선택 지역:</b> '+(allOn?'전체 지역':rows.filter(x=>sel.has(String(x.id))).map(x=>esc339(x.name)).join(' · '));
   host.onclick=e=>{const b=e.target.closest&&e.target.closest('[data-rid]');if(!b||!host.contains(b))return;e.preventDefault();const id=String(b.dataset.rid||'');if(id==='all')A.regionIds=[];else{const set=new Set(A.regionIds.map(String));if(set.has(id))set.delete(id);else set.add(id);A.regionIds=[...set]}renderRegionPicks339()};
 }
 function propChoices339(){const c=selectedCfg339();if(!c)return[];const rc=EQUIP_DATA.equipment?.[String(c.equ_next)]||c,out=[];for(const [p,v] of Object.entries(rc.exts||{})){if(Array.isArray(v)&&Number(v[0])>0&&KO_PROP_EXACT[p])out.push(p)}return [...new Set(out)].sort((a,b)=>propLabel218(a).localeCompare(propLabel218(b),'ko'))}
 function matChoices339(){const c=selectedCfg339();return c?specialMaterialsForEquip(c):[]}
 function fill339(id,items,value,label){const s=$(id);if(!s)return;s.innerHTML='';for(const it of items){const o=new Option(label(it),String(it.value));s.add(o)}if(items.some(x=>String(x.value)===String(value)))s.value=String(value)}
 function refresh339(){
   A.lv=90;
   const eqs=configs339().filter(e=>Number(e.lv)===90).map(e=>({value:e.id,e}));if(!eqs.some(x=>Number(x.value)===Number(A.equipId)))A.equipId=Number(eqs[0]?.value||0);
   fill339('#a339equip',eqs,A.equipId,x=>`${tname(x.e.type)} · ${ename(x.e)}`);
   renderRegionPicks339();
   const ps=propChoices339().map(p=>({value:p,p}));if(!ps.some(x=>x.value===A.prop))A.prop=ps[0]?.value||'';fill339('#a339prop',ps,A.prop,x=>propLabel218(x.p));
   const mats=[{value:0,m:null},...matChoices339().map(m=>({value:m.id,m}))];if(mats.some(x=>Number(x.value)===Number(R.craftSpecialId)))A.specialId=Number(R.craftSpecialId);else if(!mats.some(x=>Number(x.value)===Number(A.specialId)))A.specialId=0;fill339('#a339mat',mats,A.specialId,x=>x.value===0?'재료 없음':x.m.name);
 }
 function makeFlags339(base,prop){
   const start=clone(base),curve=rkXlCurve237(start,prop,A.mud,Math.max(1,Math.floor(A.mud)));if(!curve||!curve.front?.length)return null;
   const pool=curve.front.filter(x=>x.steps?.length);if(!pool.length)return null;
   pool.sort((a,b)=>b.total-a.total||a.mud-b.mud);const best=pool[0],max=Math.max(0,...best.steps.map(x=>Number(x.at)||0));if(!max)return null;
   const flags=Array(max).fill(false);for(const s of best.steps){const i=Number(s.at)-1;if(i>=0)flags[i]=true}
   try{
     const p=rkXilianPlanNative233(toWasmEquip(start),flags),items=p.items||[];
     const lastAccept=flags.lastIndexOf(true),stopIndex=lastAccept;
     let mud=0;for(let i=0;i<=stopIndex&&i<items.length;i++)mud+=Number(items[i]?.cost_mult||1);
     return{best,flags,plan:p,equip:p.equip||start,base:start,items,mud,lastAccept,stopIndex,scanned:items.length};
   }catch(_){return null}
 }
 function propTotal339(e,p){return (e?.exts||[]).filter(x=>x.prop===p).reduce((s,x)=>s+Number(x.value||0),0)}
 function gradeBadge339(e,p){const g=rkRefineGrade256(e,p);return g.max>0?`<span class="rk-grade256 is-${g.key}"><b>${esc339(g.label)}</b><small>${g.rounded}%</small></span>`:''}
 function layerChip339(kind,label){const cls=kind==='region'?'auto339-region':kind==='material'?'auto339-material':'auto339-mang';return `<span class="${cls}">${esc339(label)}</span>`}
 function bestMang339(base){
   if(!A.specialId)return null;
   const mat=EQUIP_DATA.special?.[String(A.specialId)],info=rkMjLevelInfo273(base);if(!mat)return null;
   const allowed=specialMaterialsForEquip(base).some(x=>Number(x.id)===Number(A.specialId));if(!allowed)return null;
   let seq=[];try{seq=rkMjSequence273(base,mat,A.mj)}catch(_){return null}
   let best=null;
   for(const z of seq){const value=info.canAscend?Number(z.v100??z.value):Number(z.value),score=Number(z.pct||0)*1000000+Math.abs(value||0);
     if(!best||score>best.score){const ne=clone(base);ne.specials=[{prop:z.prop,value}];best={score,equip:ne,base:clone(base),mat,roll:{...z,value},seq,attempts:Number(z.index||z.at||0),stones:Number(z.stones||0),fromLv:info.fromLv,toLv:info.toLv,optimized90to100:info.canAscend}}
   }
   return best
 }
 function autoCostSummary346(o){
   let silver=0,mud=0,mat=0,matName='';
   const ascend={silver:0,mud:0,mat:0,matName:'',applied:false};
   try{
     const made=virtualFromMake(o.make,o.rt?.p?.selectId);
     if(Number((EQUIP_DATA.equipment[String(made.id)]||{}).lv||made.need_lv||0)===90){
       ascend.applied=true;
       for(const c of calcShengLianCost(made)||[]){
         const qty=Number(c.n||0);
         if(c.id===3001){silver+=qty;ascend.silver+=qty}
         else if(c.id===8801){mud+=qty;ascend.mud+=qty}
         else if(c.id===3026||c.id===3036){mat+=qty;matName=c.name||matName;ascend.mat+=qty;ascend.matName=c.name||ascend.matName}
       }
     }
   }catch(_){}
   try{
     const xl=o?.xl;if(xl?.items?.length){
       const end=Number.isInteger(xl.stopIndex)?xl.stopIndex:(xl.lastAccept==null?-1:xl.lastAccept);
       if(end>=0){const t=sumXilianCosts(xl.base||o.base||o.equip,xl.items,end)||{};silver+=Number(t['은전']||0);mud+=Number(t['연금니']||0);if(t['곤오석']){mat+=Number(t['곤오석']);matName='곤오석'}if(t['청선익']){mat+=Number(t['청선익']);matName='청선익'}}
     }
   }catch(_){}
   if(!matName){const typ=Number(o?.equip?.typ||0);matName=(typ>=5&&typ<=7)?'청선익':'곤오석'}
   return{silver,mud,mat,matName,ascend};
 }
 function autoCostAside346(o){
   const c=autoCostSummary346(o);
   // 자동 시뮬레이션 목록에는 합산 금액만 표시한다.
   // 승련 재료별 내역은 장비 상세의 기존 경로에서 확인한다.
   return '<aside class="auto346-costside"><div class="auto346-costtitle">총 소모 재화 (승련 포함)</div><div><b>은화</b><span>'+esc339(moneyText271(c.silver))+'</span></div><div><b>'+esc339(c.matName)+'</b><span>'+Number(c.mat).toLocaleString('ko-KR')+'</span></div><div><b>연금니</b><span>'+Number(c.mud).toLocaleString('ko-KR')+'</span></div></aside>';
 }
 function resultCard339(o,i){
   const z=o.make,e=o.equip,cfg=EQUIP_DATA.equipment[String(e.id)]||{};
   const reg=(z.region||[]).map(x=>`${propLabel218(x.prop)} +${formatPropValue(x.prop,x.value)}`),sp=(z.special||[]).map(x=>`${propLabel218(x.prop)} +${formatPropValue(x.prop,x.value)}`);
   const exts=e?.exts||[],vals=[0,1,2].map(i=>exts[i]&&exts[i].prop===A.prop?formatPropValue(A.prop,exts[i].value):'—'),total=exts.filter(x=>x.prop===A.prop).reduce((a,x)=>a+Number(x.value||0),0);
   const regionInline=reg.map(x=>layerChip339('region','지역 '+x)).join(''),materialInline=sp.map(x=>layerChip339('material','재료 '+x)).join('');
   const mj=o.mj?layerChip339('mang',`망정 #${o.mj.roll?.index||o.mj.attempts} ${o.mj.mat?.name||''} · ${propLabel218(o.mj.roll?.prop)} +${formatPropValue(o.mj.roll?.prop,o.mj.roll?.value)}`):layerChip339('mang',A.specialId?`망정 ${A.mj}회 · 선택 재료 결과 없음`:'망정 · 재료 미선택');
   const craft=`<div class="auto345-optionblock"><strong>제작 옵션</strong><span>${(z.exts||[]).map(x=>`${esc339(propLabel218(x.prop))} +${esc339(formatPropValue(x.prop,x.value))}`).join(' · ')||'없음'}</span></div>`;
   const refined=`<div class="auto345-optionblock"><strong>정련 옵션</strong><span class="auto345-refine-chip"><b>1옵션</b>${esc339(vals[0])}</span><span class="auto345-refine-chip"><b>2옵션</b>${esc339(vals[1])}</span><span class="auto345-refine-chip"><b>3옵션</b>${esc339(vals[2])}</span><span class="auto345-refine-chip total"><b>총합</b>${esc339(formatPropValue(A.prop,total))}</span>${gradeBadge339(e,A.prop)}</div>`;
   return `<div class="auto339-result auto346-result" data-a339="${i}"><div class="auto346-main"><div class="auto339-title"><div><b>${esc339(e.name||ename(cfg))}</b><span class="meta"> · 제작 #${z.index} · ${esc339(routeDisplayName(o.rt))}</span></div><div>${qualityHtml226(z.color)}</div></div><div class="auto345-optionrow">${craft}${refined}</div><div class="auto339-inline">${regionInline}${materialInline}${mj}</div></div>${autoCostAside346(o)}</div>`
 }
 function resultRegionIds339(){return [...new Set(A.results.map(o=>routeKey339(o.rt)))]}
 function renderResultFilter339(){
   const host=$('#a345filter');if(!host)return;
   const ids=resultRegionIds339(),names=new Map(regionChoices339().map(x=>[x.id,x.name]));
   A.filterRegionIds=A.filterRegionIds.map(String).filter(x=>ids.includes(String(x)));
   const allOn=!A.filterRegionIds.length,sel=new Set(A.filterRegionIds);
   host.innerHTML='<div class="auto345-filter-wrap"><div class="auto349-filter-head"><b>결과 지역 필터</b><div class="auto349-sort"><button type="button" data-sort="region" class="'+(A.sortMode==='region'?'on':'')+'">지역별 순서</button><button type="button" data-sort="value" class="'+(A.sortMode==='value'?'on':'')+'">수치 높은순</button></div></div><div class="auto345-result-filter"><button type="button" class="all '+(allOn?'on':'')+'" aria-pressed="'+allOn+'" data-frid="all">'+(allOn?'✓ ':'')+'전체</button>'+ids.map(id=>{const on=sel.has(String(id));return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-frid="'+esc339(id)+'">'+(on?'✓ ':'')+esc339(names.get(id)||id)+'</button>'}).join('')+'</div></div>';
   host.querySelectorAll('[data-frid]').forEach(b=>b.onclick=()=>{const id=String(b.dataset.frid||'');if(id==='all'){A.filterRegionIds=[]}else{const set=new Set(A.filterRegionIds.map(String));if(set.has(id))set.delete(id);else set.add(id);A.filterRegionIds=[...set]}A.page=1;renderAutoResults339()});
   host.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{A.sortMode=String(b.dataset.sort||'region');A.page=1;renderAutoResults339()});
 }
 function autoRegionOrder339(){
   const order=new Map();regionChoices339().forEach((x,i)=>order.set(String(x.id),i));return order;
 }
 function autoValue339(o){return propTotal339(o?.equip,A.prop)}
 function sortAutoResults339(rows){
   const out=rows.slice();
   if(A.sortMode==='value'){
     out.sort((a,b)=>autoValue339(b)-autoValue339(a)||Number(a.make?.index||0)-Number(b.make?.index||0)||Number(a.rt?.npc?.id||0)-Number(b.rt?.npc?.id||0));
     return out;
   }
   const order=autoRegionOrder339();
   out.sort((a,b)=>(order.get(routeKey339(a.rt))??9999)-(order.get(routeKey339(b.rt))??9999)||Number(a.make?.index||0)-Number(b.make?.index||0)||Number(a.rt?.npc?.id||0)-Number(b.rt?.npc?.id||0));
   return out;
 }
 function renderAutoResults339(){
   const res=$('#a339res');if(!res)return;
   const allow=A.filterRegionIds.length?new Set(A.filterRegionIds.map(String)):null;
   const filtered=allow?A.results.filter(o=>allow.has(routeKey339(o.rt))):A.results;
   const sorted=sortAutoResults339(filtered),p=eqPageBounds(A.page,sorted.length,12),top=sorted.slice(p.from,p.to);A.page=p.page;A.top=top;
   res.innerHTML=top.length?'<h3 class="eq-results-title">자동 시뮬레이션 결과 <span>'+p.total.toLocaleString('ko-KR')+'개</span></h3>'+top.map(resultCard339).join('')+eqPageNav(p,'auto'):'<p class="note218">선택한 지역의 자색 제작 결과가 없습니다.</p>';
   res.querySelectorAll('[data-eq-page]').forEach(b=>b.onclick=()=>{A.page+=b.dataset.eqPage.endsWith('next')?1:-1;renderAutoResults339();res.scrollIntoView({block:'start'})});
   renderResultFilter339();
   res.querySelectorAll('[data-a339]').forEach(el=>el.onclick=()=>{const o=top[Number(el.dataset.a339)];if(!o)return;try{A.parentScroll=(window.parent&&window.parent!==window)?window.parent.scrollY:window.scrollY}catch(_){A.parentScroll=0}showDetailTop233(o,'auto','xl')})
 }
 async function run339(){
   const job=++generation;
   if(!ensureRngLoaded()){const p=$('#a339prog');if(p)p.textContent='세이브 데이터를 먼저 불러와 주세요.';return}
   const cfg=selectedCfg339(),routes=routeList339();if(!cfg||!routes.length||!A.prop)return;
   const prog=$('#a339prog'),res=$('#a339res');A.results=[];A.filterRegionIds=[];A.page=1;res.innerHTML='';let done=0;
   for(const rt of routes){
     if(job!==generation)return;
     const paper=rt.p?.paper||EQUIP_DATA.papers[String(rt.p?.selectId)]||{},req={equip_id:Number(cfg.id),select_id:Number(rt.p?.selectId||paper.id),npc_id:Number(rt.npc.id),min_color:Number(paper.min_color||1),max_color:Number(paper.max_color||4),special_id:Number(A.specialId||0)};
     const pre=rkMakePreviewNative233(req,A.count);for(const z of (pre.items||[])){
       if(job!==generation)return;
       done++;if(Number(z.color)!==4){if(done%20===0)await new Promise(r=>setTimeout(r,0));continue}
       if(prog&&done%10===0)prog.textContent=`자색 제작·정련·망정 분석 중 ${done}/${routes.length*A.count}`;
       let base=virtualFromMake(z,req.select_id),xl=null,finalEq=base,mj=null;
       if(Number(z.color)>=4){base=rkAscendForRefine218(base);xl=makeFlags339(base,A.prop);if(xl)finalEq=xl.equip}
       const mjBase=clone(finalEq),madeCfg=EQUIP_DATA.equipment[String(z.equip_id)]||{},finalCfg=EQUIP_DATA.equipment[String(finalEq.id)]||{};
       if(Number(madeCfg.lv)===90&&Number(finalCfg.lv)>=100)mjBase._rkAscendedFrom=Number(z.equip_id);
       mj=bestMang339(mjBase);if(mj)finalEq=mj.equip;
       finalEq._make_region=clone(z.region||[]); // Keep the exact craft-region bonus through refinement and mangjing.
       const obj={equip:finalEq,base:clone(base),make:z,rt,recipe:{lvs:[90],parts:[Number(cfg.type)],equipIds:[Number(cfg.id)],colors:[Number(z.color)],reqs:[{where:'exts',prop:A.prop,min:0,label:propLabel218(A.prop)}]},xl,mj,searchBudget264:{mud:A.mud,mj:A.mj},_rkXlFlags:xl?.flags?.slice()||[],_rkXlN:Math.max(100,xl?.items?.length||xl?.flags?.length||0),_rkMjN:Math.max(20,A.mj)};
       A.results.push(obj);if(done%10===0)await new Promise(r=>setTimeout(r,0));
     }
   }
   if(job!==generation)return;
   A.results.sort((a,b)=>{const order=autoRegionOrder339();return (order.get(routeKey339(a.rt))??9999)-(order.get(routeKey339(b.rt))??9999)||Number(a.make.index)-Number(b.make.index)||Number(a.rt?.npc?.id||0)-Number(b.rt?.npc?.id||0)});
   renderAutoResults339();if(prog)prog.textContent=`완료 · 자색 ${A.results.length}개 · 페이지당 12개 표시 · 선택 재료 망정 ${A.mj}회 자동 검색`;
 }
 window.paintAutoEquip339=function(m){
   m.innerHTML=`<details class="box218 eq-auto-conditions" ${A.results.length?'':'open'}><summary>자동 시뮬레이션 조건</summary><div class="bbody"><div class="auto339-grid"><div class="auto339-box"><b>장비</b><div class="auto339-row"><span class="auto346-base90">90급 제작 기반</span><select class="rinput" id="a339equip"></select></div></div><div class="auto339-box"><b>지역</b><div class="auto345-region-picks" id="a339regions"></div><div class="auto346-region-summary" id="a339regionSummary"><b>현재 선택 지역:</b> 전체 지역</div></div><div class="auto339-box"><b>목표 옵션</b><select class="rinput" id="a339prop"></select></div><div class="auto339-box"><b>최초 특수재료</b><select class="rinput" id="a339mat"></select></div></div><div class="budget" style="margin-top:10px"><label><b>제작</b><input class="num218" id="a339count" type="number" min="1" max="1000" value="${A.count}"> 회</label><label><b>정련</b><input class="num218" id="a339mud" type="number" min="0" max="2500" value="${A.mud}"> 연금니</label><label><b>망정</b><input class="num218" id="a339mj" type="number" min="1" max="100" value="${A.mj}"> 회</label></div><button class="rbtn primary" id="a339go">자동 시뮬레이션 시작</button><div class="auto339-progress" id="a339prog">조건을 선택하고 시작하세요.</div></div></details><div id="a345filter"></div><div id="a339res" class="auto339-results"></div>`;
   refresh339();
   $('#a339equip').onchange=e=>{A.equipId=Number(e.target.value);A.regionIds=[];A.filterRegionIds=[];A.prop='';A.specialId=0;R.craftSpecialId=0;refresh339()};$('#a339prop').onchange=e=>A.prop=e.target.value;$('#a339mat').onchange=e=>{A.specialId=Number(e.target.value);R.craftSpecialId=A.specialId};$('#a339count').onchange=e=>A.count=Math.max(1,Math.min(1000,Number(e.target.value)||100));$('#a339mud').onchange=e=>A.mud=Math.max(0,Math.min(2500,Number(e.target.value)||0));$('#a339mj').onchange=e=>A.mj=Math.max(1,Math.min(100,Number(e.target.value)||20));$('#a339go').onclick=run339;
   if(A.results.length){renderAutoResults339();const p=$('#a339prog');if(p)p.textContent=`이전 자동 시뮬레이션 결과 · ${A.results.length}개 · 망정 ${A.mj}회`;requestAnimationFrame(()=>{try{if(window.parent&&window.parent!==window)window.parent.scrollTo(0,A.parentScroll||0);else window.scrollTo(0,A.parentScroll||0)}catch(_){}})}
 };
})();

window.nangman350FocusEquipment=function(snapshot,initialTab){
 if(!snapshot)return {ok:false,message:'장비 정보가 없습니다'};
 if(snapshot._edsConditional===true){
  const id=Number(snapshot.id??snapshot.ID),cfg=EQUIP_DATA.equipment[String(id)];
  if(!cfg||Number(snapshot.color??snapshot.Color)!==4||!Number.isSafeInteger(snapshot.CZSeed)||snapshot.CZSeed<=0||!Number.isSafeInteger(snapshot.MJSeed)||snapshot.MJSeed<=0||!Array.isArray(snapshot.exts)||snapshot.exts.length!==3||snapshot.exts.some(x=>!x.prop||!Number.isFinite(x.value)))return {ok:false,message:'드랍 장비의 예측 데이터가 불완전합니다.'};
  const item={...snapshot,id,color:4,S:0,_edsConditional:true};
  RK237.mode='all';RK237.xlScan=1000;RK237.mjN=100;
  window.__nangman350SuppressDetailEvent=true;
  try{showDetailTop233(item,'owned',initialTab==='mj'?'mj':initialTab==='route'?'route':'xl')}
  finally{window.__nangman350SuppressDetailEvent=false;}
  return {ok:true,source:'predicted-drop',message:'예측 장비 · 정련·망정 결과는 조건부입니다.'};
 }
 const cached=window.__nangman350ActiveDetail;
 if(cached&&snapshot.__nangman350DetailToken!=null&&
    Number(snapshot.__nangman350DetailToken)===cached.token){
  window.__nangman350SuppressDetailEvent=true;
  try{showDetailTop233(cached.obj,cached.backView||'find',initialTab||'route')}
  finally{window.__nangman350SuppressDetailEvent=false}
  return {ok:true,source:'live-result',message:'선택한 계산 결과의 원본 정련·망정·촉련 상세'};
 }
 syncOwned();
 const id=Number(snapshot.ID??snapshot.id??snapshot.equip_id??snapshot.equipId),onlyId=Number(snapshot.OnlyID??snapshot.only_id??snapshot.onlyId??0);
 const catalogOnly=!!snapshot.catalogOnly;
 let matches=catalogOnly?[]:R.owned.filter(e=>Number(e.id)===id);
 if(onlyId)matches=matches.filter(e=>Number(e.only_id??e.onlyId??e.OnlyID)===onlyId);
 for(const [raw,key] of [['CZSeed','CZSeed'],['MJSeed','MJSeed'],['S','S']]){
  if(snapshot[raw]!=null)matches=matches.filter(e=>Number(e[key])===Number(snapshot[raw]));
 }
 // Complete external RNG snapshots must not silently select an unrelated saved item.
 const hasSeedSnapshot=snapshot.CZSeed!=null&&snapshot.MJSeed!=null&&snapshot.S!=null&&
   (Array.isArray(snapshot.EnExts)||Array.isArray(snapshot.exts))&&
   (snapshot.Color!=null||snapshot.color!=null);
 if(hasSeedSnapshot){
  const cfg=EQUIP_DATA.equipment[String(id)];
  if(!cfg)return {ok:false,message:'장비 데이터가 없습니다.'};
  const predicted=toEquipInstance(snapshot,'계산 결과 · 전달된 시드',false);
  showDetailTop233(predicted,'owned',initialTab||'route');
  return {ok:true,source:'snapshot'};
 }
 if(matches.length!==1){
  if(matches.length>1)return {ok:false,message:'같은 장비가 여러 개 있습니다. 고유 번호 또는 시드로 선택해야 합니다.'};
  const cfg=EQUIP_DATA.equipment[String(id)];
  if(!cfg)return {ok:false,message:'장비 데이터가 없습니다.'};
  R.sel=null;
  const target=q('#rmain');
  if(target)target.innerHTML=`<section class="rb-detail233"><h2>${esc(ename(cfg))}</h2><div class="meta">${esc(Number(cfg.lv||0))}급 · ${esc(tname(cfg.type))} · 장비 #${esc(id)}</div><p class="note218">장비 정보와 상세 페이지를 표시합니다. 이 장비의 개별 정련·망정·촉련 결과는 실제 아이템 시드와 추가 옵션이 있어야 계산할 수 있습니다. 현재는 해당 세이브 인스턴스가 없으므로 임의의 예측을 표시하지 않습니다.</p><div class="tabs218"><button type="button" class="on">장비 정보</button><button type="button" disabled>정련</button><button type="button" disabled>망정</button><button type="button" disabled>촉련</button></div></section>`;
  return {ok:true,source:'catalog',message:'장비 도감 정보 표시 · 개별 계산 시드는 없음'};
 }
 showDetailTop233(matches[0],'owned',initialTab||'route');
 return {ok:true,source:'owned'};
};
window.rk218Open=open;window.mountEquipment=mount;window.cancelEquipment=()=>{R.searchToken++;R.region.renderToken++;generation++;};
})();

 await initApp();
 window.mountEquipment();
 let active=null,lastSave=null,lastFocus=null;
 return {node:host,apply(save,theme){
  if(disposed)return;
  wrapper.dataset.nangmanTheme=theme==='ink'?'dark':'light';
  if(save&&save!==lastSave){window.cancelEquipment();window.loadSaveData(save);lastSave=save;active=null;lastFocus=null;}
 },open(view){if(disposed)return;if(active===view&&!lastFocus)return;window.cancelEquipment();window.rk218Open(view);active=view;lastFocus=null;},
 focus(item,tab,force=false){if(disposed)return {ok:false,message:'장비 화면이 종료되었습니다.'};if(!force&&lastFocus?.item===item&&lastFocus?.tab===tab)return lastFocus.result;
  window.__nangman350SuppressDetailEvent=true;
  try{const result=window.nangman350FocusEquipment(item,tab);lastFocus={item,tab,result};return result;}finally{window.__nangman350SuppressDetailEvent=false;}
 },pause(){window.cancelEquipment();},dispose(){if(disposed)return;disposed=true;window.cancelEquipment();__mo.disconnect();window.__EQUIP_SAVE_ROOT__=null;DROP_SAVE_ROOT=null;lastSave=null;lastFocus=null;host.remove();}};
}
