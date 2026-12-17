# تقرير الفحص الأمني للمهارات — SkillSpector (NVIDIA)

**المهارات المفحوصة:** 381 · **الوضع:** static فقط (بدون LLM)

> ⚠️ **ملاحظة جوهرية:** الفحص الثابت (بدون المحلّل الدلالي LLM) يرصد **القدرات الخطرة** لا **النيّة الخبيثة**. أي مهارة تنفّذ كوداً أو تجلب روابط أو تعدّل ملفات تُرصد كـ CRITICAL — وهذا طبيعي للمهارات القوية. **معظم المهارات المُعلّمة أدناه رسمية ومعروفة** (Anthropic, Cloudflare, HuggingFace, NVIDIA...). CRITICAL هنا = "يستحق المراجعة" لا "خبيث".

## التوزيع

| الخطورة | العدد |
|---------|-------|
| CRITICAL | 35 |
| HIGH | 24 |
| MEDIUM | 80 |
| LOW | 242 |

## CRITICAL (35) — الأعلى قدرةً/خطورةً

| الدرجة | المهارة | ثغرات مرصودة |
|--------|---------|--------------|
| 100 | `banana` | 13 |
| 100 | `claude-api` | 67 |
| 100 | `cloudflare-deploy` | 457 |
| 100 | `cloudflare` | 509 |
| 100 | `composio` | 15 |
| 100 | `constant-time-analysis` | 19 |
| 100 | `design` | 18 |
| 100 | `devcontainer-setup` | 24 |
| 100 | `fal-redesign` | 30 |
| 100 | `figma-use` | 17 |
| 100 | `gha-security-review` | 40 |
| 100 | `huggingface-llm-trainer` | 26 |
| 100 | `hyperframes` | 74 |
| 100 | `impeccable` | 52 |
| 100 | `mcp-builder` | 24 |
| 100 | `media-use` | 267 |
| 100 | `migrate-to-codex` | 14 |
| 100 | `security-best-practices` | 41 |
| 100 | `security-review` | 106 |
| 100 | `semgrep` | 13 |
| 100 | `sharp-edges` | 47 |
| 100 | `skill-creator` | 10 |
| 100 | `skill-scanner` | 67 |
| 100 | `testing-handbook-generator` | 16 |
| 100 | `ui-ux-pro-max` | 44 |
| 100 | `yara-rule-authoring` | 11 |
| 100 | `zeroize-audit` | 21 |
| 93 | `hyperframes-cli` | 187 |
| 93 | `react-native-best-practices` | 75 |
| 90 | `huggingface-tool-builder` | 3 |
| 87 | `algorand-vulnerability-scanner` | 9 |
| 87 | `brand` | 8 |
| 85 | `claude-in-chrome-troubleshooting` | 7 |
| 85 | `native-data-fetching` | 19 |
| 82 | `modern-python` | 11 |

## HIGH (24)

| الدرجة | المهارة | ثغرات |
|--------|---------|-------|
| 75 | `winui-app` | 10 |
| 74 | `angular-developer` | 9 |
| 73 | `agentic-actions-auditor` | 9 |
| 72 | `expo-brownfield` | 28 |
| 72 | `genmedia` | 4 |
| 72 | `marketing-plan` | 8 |
| 72 | `remotion-best-practices` | 38 |
| 71 | `hf-cli` | 7 |
| 70 | `render-deploy` | 19 |
| 68 | `train-sentence-transformers` | 6 |
| 67 | `let-fate-decide` | 10 |
| 66 | `imagegen` | 6 |
| 62 | `speech` | 5 |
| 61 | `second-opinion` | 10 |
| 60 | `agents-sdk` | 6 |
| 60 | `workers-best-practices` | 19 |
| 59 | `cloudflare-email-service` | 28 |
| 58 | `slideshow` | 8 |
| 57 | `notion-knowledge-capture` | 8 |
| 57 | `remotion-to-hyperframes` | 41 |
| 56 | `remotion-motion-graphics` | 6 |
| 53 | `audit-context-building` | 3 |
| 53 | `openai-docs` | 3 |
| 51 | `vector-forge` | 18 |

---

## التوصية

- **للتقييم الحقيقي للنيّة** (تمييز الخبيث من القوي-الشرعي): شغّل الفحص الدلالي بمفتاح LLM:
  `SKILLSPECTOR_PROVIDER=openai OPENAI_API_KEY=... skillspector scan <skill>`
- المهارات المجهولة المصدر ذات الدرجات العالية هي الأولى بالمراجعة اليدوية؛ المهارات الرسمية (skill-creator, impeccable, cloudflare, hyperframes...) قدراتها مشروعة.
