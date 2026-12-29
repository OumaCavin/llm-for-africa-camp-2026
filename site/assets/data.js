window.CAMP_DATA = {
 "summary": {
  "languages_total": 12,
  "spoken_total": 11,
  "full_cascade": [
   "isiZulu",
   "English",
   "isiXhosa",
   "Afrikaans",
   "Sepedi",
   "Setswana",
   "Xitsonga"
  ],
  "full_cascade_count": 7,
  "full_cascade_rows": [
   "isiZulu",
   "English",
   "isiXhosa",
   "Afrikaans",
   "Sepedi",
   "Setswana",
   "Xitsonga",
   "Kiswahili"
  ],
  "not_served": [
   "South African Sign Language"
  ],
  "checked_utc": "2026-12-15 11:45 UTC",
  "device": "cpu",
  "wikipedia_ratio": 554.3,
  "token_tax": {
   "NLLB-200": 1.2322,
   "Qwen2.5 (general LLM)": 2.1817,
   "GPT-2 (2019)": 2.4081
  },
  "diagram_count": 62
 },
 "coverage": {
  "columns": [
   "1 Spoken language ID | Simba-SLID-49",
   "1 Spoken language ID | MMS-LID-256",
   "1 Spoken language ID | any",
   "2 ASR | Whisper (stock)",
   "2 ASR | DSFSI Whisper",
   "2 ASR | MMS-1b-all adapter",
   "2 ASR | any",
   "3 Translation | NLLB-200",
   "3 Translation | MADLAD-400",
   "3 Translation | AfriNLLB",
   "3 Translation | any",
   "4 TTS | MMS-TTS",
   "4 TTS | OmniVoice",
   "4 TTS | Sema Afro TTS",
   "4 TTS | any",
   "Cascade | all 4 stages"
  ],
  "stages": [
   {
    "stage": "1 Spoken language ID",
    "model": "Simba-SLID-49"
   },
   {
    "stage": "1 Spoken language ID",
    "model": "MMS-LID-256"
   },
   {
    "stage": "1 Spoken language ID",
    "model": "any"
   },
   {
    "stage": "2 ASR",
    "model": "Whisper (stock)"
   },
   {
    "stage": "2 ASR",
    "model": "DSFSI Whisper"
   },
   {
    "stage": "2 ASR",
    "model": "MMS-1b-all adapter"
   },
   {
    "stage": "2 ASR",
    "model": "any"
   },
   {
    "stage": "3 Translation",
    "model": "NLLB-200"
   },
   {
    "stage": "3 Translation",
    "model": "MADLAD-400"
   },
   {
    "stage": "3 Translation",
    "model": "AfriNLLB"
   },
   {
    "stage": "3 Translation",
    "model": "any"
   },
   {
    "stage": "4 TTS",
    "model": "MMS-TTS"
   },
   {
    "stage": "4 TTS",
    "model": "OmniVoice"
   },
   {
    "stage": "4 TTS",
    "model": "Sema Afro TTS"
   },
   {
    "stage": "4 TTS",
    "model": "any"
   },
   {
    "stage": "Cascade",
    "model": "all 4 stages"
   }
  ],
  "rows": [
   {
    "language": "isiZulu",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'zul' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'zul' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "<|zu|> not in lang_to_id",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/whisper-large-v3-turbo-anv-zul exists",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.zul.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token zul_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists zu",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists zu",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-zul",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists zu",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists zu",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "English",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'eng' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'eng' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "<|en|> in lang_to_id",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no dsfsi-anv/whisper-large-v3-turbo-anv-eng",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.eng.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token eng_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists en",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists en",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "facebook/mms-tts-eng exists",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists en",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists en",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "isiXhosa",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'xho' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'xho' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "<|xh|> not in lang_to_id",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/za-anv-multilingual-whisper-v3-turbo card lists xho",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.xho.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token xho_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists xh",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-xho",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists xh",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists xh",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "Afrikaans",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'afr' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'afr' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "<|af|> in lang_to_id",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no dsfsi-anv/whisper-large-v3-turbo-anv-afr",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.afr.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token afr_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists af",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists af",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-afr",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists af",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists af",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "Sepedi",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'nso' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'nso' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no dsfsi-anv/whisper-large-v3-turbo-anv-nso",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.nso.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token nso_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists nso",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-nso",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists nso",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists nso",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "Sesotho",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'sot' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'sot' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/whisper-large-v3-turbo-anv-sot exists",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "adapter.sot.safetensors absent",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token sot_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists st",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-sot",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": false,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": false,
      "evidence": []
     }
    ]
   },
   {
    "language": "Setswana",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'tsn' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'tsn' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/whisper-large-v3-turbo-anv-tsn exists",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "adapter.tsn.safetensors absent",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token tsn_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists tn",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-tsn",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists tn",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "siSwati",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'ssw' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'ssw' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no dsfsi-anv/whisper-large-v3-turbo-anv-ssw",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "adapter.ssw.safetensors absent",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": false,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token ssw_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists ss",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-ssw",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": false,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": false,
      "evidence": []
     }
    ]
   },
   {
    "language": "Tshivenda",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'ven' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'ven' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/whisper-large-v3-turbo-anv-ven exists",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "adapter.ven.safetensors absent",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "token ven_Latn not in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists ve",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-ven",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": false,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": false,
      "evidence": []
     }
    ]
   },
   {
    "language": "Xitsonga",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'tso' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'tso' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/whisper-large-v3-turbo-anv-tso exists",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.tso.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token tso_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists ts",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "facebook/mms-tts-tso exists",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   },
   {
    "language": "isiNdebele",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'nbl' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "label 'nbl' not in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no Whisper language code",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "dsfsi-anv/za-anv-multilingual-whisper-v3-turbo card lists nbl",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "adapter.nbl.safetensors absent",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "token nbl_Latn not in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists nr",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no facebook/mms-tts-nbl",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "not on the model card",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": false,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": false,
      "evidence": []
     }
    ]
   },
   {
    "language": "Kiswahili",
    "cells": [
     {
      "stage": "1 Spoken language ID",
      "model": "Simba-SLID-49",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'swh' in config.json",
        "licence": "CC-BY-4.0 on its card; base model CC-BY-NC-SA (check)"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "MMS-LID-256",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "label 'swh' in config.json",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "1 Spoken language ID",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "2 ASR",
      "model": "Whisper (stock)",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "<|sw|> in lang_to_id",
        "licence": "MIT"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "DSFSI Whisper",
      "ok": false,
      "evidence": [
       {
        "result": "·",
        "evidence": "no dsfsi-anv/whisper-large-v3-turbo-anv-swh",
        "licence": "MIT; its training data bars voice synthesis (check)"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "MMS-1b-all adapter",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "adapter.swh.safetensors present",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "2 ASR",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "3 Translation",
      "model": "NLLB-200",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "token swh_Latn in the tokenizer",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "MADLAD-400",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists sw",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "AfriNLLB",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists sw",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "3 Translation",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "4 TTS",
      "model": "MMS-TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "facebook/mms-tts-swh exists",
        "licence": "CC-BY-NC-4.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "OmniVoice",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists sw",
        "licence": "code Apache-2.0, weights CC-BY-NC"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "Sema Afro TTS",
      "ok": true,
      "evidence": [
       {
        "result": "✓",
        "evidence": "card lists sw",
        "licence": "Apache-2.0"
       }
      ]
     },
     {
      "stage": "4 TTS",
      "model": "any",
      "ok": true,
      "evidence": []
     },
     {
      "stage": "Cascade",
      "model": "all 4 stages",
      "ok": true,
      "evidence": []
     }
    ]
   }
  ]
 },
 "token": {
  "tax": [
   {
    "tokenizer": "NLLB-200",
    "model": "facebook/nllb-200-distilled-600M",
    "isizulu": 11312,
    "english": 9180,
    "ratio": 1.2322
   },
   {
    "tokenizer": "Qwen2.5 (general LLM)",
    "model": "Qwen/Qwen2.5-0.5B-Instruct",
    "isizulu": 18014,
    "english": 8257,
    "ratio": 2.1817
   },
   {
    "tokenizer": "GPT-2 (2019)",
    "model": "openai-community/gpt2",
    "isizulu": 19532,
    "english": 8111,
    "ratio": 2.4081
   }
  ],
  "splits": [
   {
    "word": "zentelaziyehlukahlukakusuka",
    "tokenizer": "NLLB-200",
    "pieces": 7,
    "split": "·zente | lazi | ye | hluka | hluk | akus | uka"
   },
   {
    "word": "zentelaziyehlukahlukakusuka",
    "tokenizer": "Qwen2.5 (general LLM)",
    "pieces": 12,
    "split": "zent | el | az | iy | eh | l | uk | ahl | uk | ak | us | uka"
   },
   {
    "word": "zentelaziyehlukahlukakusuka",
    "tokenizer": "GPT-2 (2019)",
    "pieces": 14,
    "split": "z | ent | el | azi | ye | h | lu | k | ah | lu | k | ak | us | uka"
   },
   {
    "word": "izishushuluziziphenukela",
    "tokenizer": "NLLB-200",
    "pieces": 7,
    "split": "·iz | ish | ush | ulu | zizi | phen | ukela"
   },
   {
    "word": "izishushuluziziphenukela",
    "tokenizer": "Qwen2.5 (general LLM)",
    "pieces": 10,
    "split": "iz | ish | ush | ul | uz | iz | iph | enu | k | ela"
   },
   {
    "word": "izishushuluziziphenukela",
    "tokenizer": "GPT-2 (2019)",
    "pieces": 10,
    "split": "iz | ish | ush | ul | uz | iz | ip | hen | uke | la"
   },
   {
    "word": "kweziyisishiyagalolunye",
    "tokenizer": "NLLB-200",
    "pieces": 5,
    "split": "·kwezi | yis | ishiya | gal | olunye"
   },
   {
    "word": "kweziyisishiyagalolunye",
    "tokenizer": "Qwen2.5 (general LLM)",
    "pieces": 11,
    "split": "k | we | zi | y | is | ish | iy | agal | ol | un | ye"
   },
   {
    "word": "kweziyisishiyagalolunye",
    "tokenizer": "GPT-2 (2019)",
    "pieces": 12,
    "split": "k | we | z | iy | is | ish | iy | ag | al | ol | un | ye"
   },
   {
    "word": "okungokwezobuchwepheshe",
    "tokenizer": "NLLB-200",
    "pieces": 5,
    "split": "·okung | ok | wez | obu | chwepheshe"
   },
   {
    "word": "okungokwezobuchwepheshe",
    "tokenizer": "Qwen2.5 (general LLM)",
    "pieces": 11,
    "split": "ok | ung | ok | we | z | ob | uch | w | ep | hes | he"
   },
   {
    "word": "okungokwezobuchwepheshe",
    "tokenizer": "GPT-2 (2019)",
    "pieces": 11,
    "split": "ok | ung | ok | we | z | ob | uch | w | ep | hes | he"
   }
  ]
 },
 "gap": {
  "rows": [
   {
    "language": "isiZulu",
    "iso639_1": "zu",
    "iso639_3": "zul",
    "wikipedia": 11561,
    "pairs": 3780
   },
   {
    "language": "English",
    "iso639_1": "en",
    "iso639_3": "eng",
    "wikipedia": 6407814,
    "pairs": null
   },
   {
    "language": "isiXhosa",
    "iso639_1": "xh",
    "iso639_3": "xho",
    "wikipedia": 1883,
    "pairs": 3804
   },
   {
    "language": "Afrikaans",
    "iso639_1": "af",
    "iso639_3": "afr",
    "wikipedia": 112518,
    "pairs": 3801
   },
   {
    "language": "Sepedi",
    "iso639_1": "",
    "iso639_3": "nso",
    "wikipedia": 8650,
    "pairs": 3738
   },
   {
    "language": "Sesotho",
    "iso639_1": "st",
    "iso639_3": "sot",
    "wikipedia": 1099,
    "pairs": 3817
   },
   {
    "language": "Setswana",
    "iso639_1": "tn",
    "iso639_3": "tsn",
    "wikipedia": 1585,
    "pairs": 3596
   },
   {
    "language": "siSwati",
    "iso639_1": "ss",
    "iso639_3": "ssw",
    "wikipedia": 945,
    "pairs": 3804
   },
   {
    "language": "Tshivenda",
    "iso639_1": "ve",
    "iso639_3": "ven",
    "wikipedia": 840,
    "pairs": 399
   },
   {
    "language": "Xitsonga",
    "iso639_1": "ts",
    "iso639_3": "tso",
    "wikipedia": 785,
    "pairs": 3748
   },
   {
    "language": "isiNdebele",
    "iso639_1": "nr",
    "iso639_3": "nbl",
    "wikipedia": 0,
    "pairs": 297
   },
   {
    "language": "Kiswahili",
    "iso639_1": "sw",
    "iso639_3": "swh",
    "wikipedia": 78587,
    "pairs": null
   }
  ]
 },
 "cascade": {
  "checked_utc": "2026-12-15 11:45 UTC",
  "device": "cpu",
  "clips": [
   {
    "id": 1545,
    "asr_heard": "ukhari ungaba amanzi noma wome kuyi ngesikali samanzi",
    "language_token": "<|en|>",
    "language_id_guess": "nbl",
    "language_id_confidence": 0.8779,
    "below_gate": false,
    "isiZulu": "Ukhari ungaba “manzi” noma “wome” kuya ngesikali samanzi.",
    "english_reference": "A curry can be either \"dry\" or \"wet\" depending on the amount of liquid.",
    "cascade_translation": "a jar can be watered or dried on a water scale"
   },
   {
    "id": 1510,
    "asr_heard": "inhlangano yezizwe ezihlangene ifuna ukuqedela isikhwama sokusiza amazwe athintwe ukufundumala kwembulunga yonke ukuba abhekane nomathonya",
    "language_token": "<|sw|>",
    "language_id_guess": "nbl",
    "language_id_confidence": 0.7923,
    "below_gate": false,
    "isiZulu": "Inhlangano Yezizwe Ezihlangene ifuna ukuqedela isikhwama sokusiza amazwe athintwe ukufudumala kwembulunga yonke ukuba abhekane namathonya.",
    "english_reference": "The U.N. also hopes to finalize a fund to help countries affected by global warming to cope with the impacts.",
    "cascade_translation": "the United Nations seeks to complete a fund to help countries affected by global warming to cope with the impacts"
   },
   {
    "id": 1585,
    "asr_heard": "ngokuhamba kwesikhathi njengoba iqembu elisha liqala ukujwayela indawo yalo entsha liqala ukuya libukeka lingafani neqembu elinye",
    "language_token": "<|sw|>",
    "language_id_guess": "nbl",
    "language_id_confidence": 0.6849,
    "below_gate": false,
    "isiZulu": "Ngokuhamba kwesikhathi, njengoba iqembu elisha liqala ukujwayela indawo yalo entsha, liqala ukuya libukeka lingafani neqembu elinye.",
    "english_reference": "Over time, as the new population begins to adapt to their new environment, they start to look less and less like the other population.",
    "cascade_translation": "over time as a new group begins to adapt to its new environment it begins to look different from the other group"
   },
   {
    "id": 1538,
    "asr_heard": "indawo ephakathi kwepoint marian nefermond yenza izimo zokushayela ezinzima kakhulu emgwaqeni omkhulu wasebarfalo britishburg odlula njalo ezindaweni ezinkanabantu zasemahlathini",
    "language_token": "<|en|>",
    "language_id_guess": "xho",
    "language_id_confidence": 0.772,
    "below_gate": false,
    "isiZulu": "Indawo ephakathi kwe-Point Marion ne-Fairmont yenza izimo zokushayela ezinzima kakhulu eMgwaqweni omkhulu wase-Buffalo-Pittsburgh, odlula njalo ezindaweni ezingenabantu zasemahlathini.",
    "english_reference": "The stretch between Point Marion and Fairmont presents the most challenging driving conditions on the Buffalo-Pittsburgh Highway, passing frequently through isolated backwoods terrain.",
    "cascade_translation": "the area between point marian and fermond creates the most difficult driving conditions on the barfalo britishburg highway that frequently passes through densely populated forest areas"
   },
   {
    "id": 1542,
    "asr_heard": "umkhulumeli kabush ugoddan jondry ubize isithembiso senyakatho korea ngesinyathelo esiyinhloko emigomweni wokususwa kwezikhali zenuzi okungafakazelwa enhlonhlweni yasekorea",
    "language_token": "<|en|>",
    "language_id_guess": "nbl",
    "language_id_confidence": 0.9397,
    "below_gate": false,
    "isiZulu": "Umkhulumeli kaBush uGordon Johndroe ubize isithembiso seNyakatho Korea \"ngesinyathelo esiyinhloko emgomweni wokususwa kwezikhali zenuzi okungafakazelwa enhlonhlweni yaseKorea.\"",
    "english_reference": "Bush spokesman Gordon Johndroe called North Korea's pledge \"a major step towards the goal of achieving the verifiable denuclearization of the Korean peninsula.\"",
    "cascade_translation": "kabush spokesman ugoddan jondry called the pledge of north korea a key step towards the goals of nuclear disarmament that can be proved on the korean peninsula"
   },
   {
    "id": 1517,
    "asr_heard": "uqwaningo lwezamarobhothi luhlanganisa ukwenza imishini yenze ngokuzenzakalekayo imisebenzi edinga ukucabanga komuntu",
    "language_token": "<|en|>",
    "language_id_guess": "zul",
    "language_id_confidence": 0.5135,
    "below_gate": true,
    "isiZulu": "Ucwaningo lwezamarobothi luhlanganisa ukwenza imishini yenze ngokuzenzakalekayo imisebenzi edinga ukucabanga komuntu.",
    "english_reference": "Research in AI involves making machines to automate tasks that require intelligent behavior.",
    "cascade_translation": "robotic research involves making machines automate tasks that require human thinking"
   },
   {
    "id": 1574,
    "asr_heard": "ubusika bungaba nzima kakhulu amazinga okushisa ngasadlulele ngale kweqhwa kodwa umoya kanye nomso kwama sekuhlangene kwenza kubantu engaphezu kwalokho isikali sokushisa esikushoyo",
    "language_token": "<|sw|>",
    "language_id_guess": "toi",
    "language_id_confidence": 0.903,
    "below_gate": false,
    "isiZulu": "Ubusika bungaba nzima kakhulu: amazing okushisa angase adlulele ngale kweqhwa, kodwa umoya kanye nomswakama sekuhlangene kwenza kubande ngaphezu kwalokho isikali sokushisa esikushoyo.",
    "english_reference": "The winter can be deceptively chilly: temperatures rarely go below freezing, but the wind and humidity combine to make it feel colder than what the thermometer says.",
    "cascade_translation": "the winter can be very difficult the temperatures exceed the ice but the wind and the weather combined make people more than the temperature scale we say"
   },
   {
    "id": 1630,
    "asr_heard": "u ali velasquez wasemexico uqeda endaweni yesi 15 kuyisupajiji abesilisa abahlezi u adam hall wasenew zealand uqeda endaweni yesi 9 kuyisupajiji abesilisa abamile",
    "language_token": "<|en|>",
    "language_id_guess": "xho",
    "language_id_confidence": 0.5991,
    "below_gate": true,
    "isiZulu": "U-Arly Velasquez waseMexico uqede endaweni yesishumi nanhlanu kuyiSuper-G yabesilisa abahlezi. UAdam Hall waseNyuzilandi uqede endaweni yesishiyagalolunye kuyiSuper G yabesilisa abamile.",
    "english_reference": "Arly Velasquez of Mexico finished fifteenth in the men's sitting Super-G. New Zealand's Adam Hall finished ninth in the men's standing Super-G.",
    "cascade_translation": "ali velasquez of mexico finishes 15th in men's singles adam hall of new zealand finishes 9th in men's singles"
   }
  ],
  "seed": 1,
  "clip_ids": [
   1545,
   1510,
   1585,
   1538,
   1542,
   1517,
   1574,
   1630
  ],
  "models": {
   "language_id": "UBC-NLP/Simba-SLID-49",
   "asr": "dsfsi-anv/whisper-large-v3-turbo-anv-zul",
   "translation": "facebook/nllb-200-distilled-600M",
   "tts": "k2-fsa/OmniVoice"
  },
  "gate": 0.6,
  "language_id": {
   "seconds_per_clip": 7.224,
   "isiZulu_named_for": "1/8",
   "nguni_family": "7/8",
   "below_gate": "2/8"
  },
  "speech_recognition": {
   "seconds_per_clip": 227.595,
   "language_tokens": [
    "<|en|>",
    "<|sw|>",
    "<|sw|>",
    "<|en|>",
    "<|en|>",
    "<|en|>",
    "<|sw|>",
    "<|en|>"
   ]
  },
  "translation": {
   "chrf": {
    "isiZulu speech -> English (full cascade)": 42.4,
    "isiZulu text -> English (perfect ASR)": 59.3,
    "English text -> isiZulu": 49.1
   },
   "cost_of_asr_errors_chrf_points": 16.9,
   "wer": 0.3158,
   "cer": 0.0772
  },
  "timing_seconds_per_clip": {
   "1 spoken language ID": 7.224,
   "2 speech recognition": 227.595,
   "3 translation": 12.306
  }
 },
 "reference": {
  "source": "LLM for Africa Camp 2026, Day 5 slides, Track A lab A3 reference run (slides 14 and 17)",
  "attribution": "Transcribed from the organisers' slides by this repository. These are the organisers' reference run, not a measurement made by this repository.",
  "asr_adapters": [
   {
    "adapter": "English adapter (no isiZulu)",
    "fleurs_wer": 36.3,
    "fleurs_cer": 6.9,
    "own_voice_cer": 7.3,
    "slide": 17
   },
   {
    "adapter": "isiXhosa adapter (no isiZulu)",
    "fleurs_wer": 35.6,
    "fleurs_cer": 6.8,
    "own_voice_cer": 7.6,
    "slide": 17
   },
   {
    "adapter": "Ours: random start + 28 min of isiZulu",
    "fleurs_wer": 33.9,
    "fleurs_cer": 6.3,
    "own_voice_cer": 6.7,
    "slide": 17
   },
   {
    "adapter": "Official MMS isiZulu adapter (Meta)",
    "fleurs_wer": 32.2,
    "fleurs_cer": 5.8,
    "own_voice_cer": 6.4,
    "slide": 17
   }
  ],
  "lora_bpc": [
   {
    "corpus": "isiZulu (FLEURS)",
    "before": 3.55,
    "after": 2.13,
    "change": -40
   },
   {
    "corpus": "isiXhosa (FLEURS)",
    "before": 3.66,
    "after": 2.77,
    "change": -24
   },
   {
    "corpus": "Sepedi (FLEURS)",
    "before": 3.58,
    "after": 3.85,
    "change": 7
   },
   {
    "corpus": "English (FLEURS)",
    "before": 1.09,
    "after": 1.13,
    "change": 4
   },
   {
    "corpus": "isiZulu Wikipedia (held-out)",
    "before": 3.01,
    "after": 1.89,
    "change": -37
   }
  ]
 },
 "diagrams": {
  "entries": [
   {
    "file": "01_six_stages.svg",
    "source": "01_six_stages.mmd",
    "title": "The six stages of building a language model, and where the practical runs each one",
    "origin": "Day 2 notebook, the figure above the stage table",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "02_data_flow.svg",
    "source": "02_data_flow.mmd",
    "title": "From an openly licensed YouTube video to your private dataset and into Colab",
    "origin": "Day 2 notebook, the figure after the two collectors",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "03_lora.svg",
    "source": "03_lora.mmd",
    "title": "LoRA: a frozen weight matrix plus a trainable low-rank update",
    "origin": "Day 2 notebook, the figure in the adaptation section",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "04_hf_space_architecture.svg",
    "source": "04_hf_space_architecture.mmd",
    "title": "The collector Space: download, captions, sound, translation, voice, upload",
    "origin": "Day 2 slides, Practical 1",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "05_dataset_row.svg",
    "source": "05_dataset_row.mmd",
    "title": "What one row of the dataset holds",
    "origin": "Day 2 notebook, section 1",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "06_data_checks.svg",
    "source": "06_data_checks.mmd",
    "title": "The three checks per line, the clean-up and the train/test split",
    "origin": "Day 2 notebook, section 1",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "07_tokenizer_pipeline.svg",
    "source": "07_tokenizer_pipeline.mmd",
    "title": "From the corpus to a trained BPE tokenizer and the token tax",
    "origin": "Day 2 notebook, section 2",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "08_bpe_merges.svg",
    "source": "08_bpe_merges.mmd",
    "title": "The five BPE merge steps on the toy corpus",
    "origin": "Day 2 notebook, section 2",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "09_transformer_architecture.svg",
    "source": "09_transformer_architecture.mmd",
    "title": "The TinyGPT: embeddings, six blocks, head and loss",
    "origin": "Day 2 notebook, section 3",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "10_training_loop.svg",
    "source": "10_training_loop.mmd",
    "title": "The training loop, the learning-rate schedule, and how over-fitting shows",
    "origin": "Day 2 notebook, section 3",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "11_adaptation_paths.svg",
    "source": "11_adaptation_paths.mmd",
    "title": "Full fine-tuning against LoRA, with the measured bits per character",
    "origin": "Day 2 notebook, section 4",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "12_evaluation_pipeline.svg",
    "source": "12_evaluation_pipeline.mmd",
    "title": "Scoring the machines against your corrections, and the round trip",
    "origin": "Day 2 notebook, section 5",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "13_bpc_domains.svg",
    "source": "13_bpc_domains.mmd",
    "title": "The domain gap between written and spoken isiZulu",
    "origin": "Day 2 notebook, section 4",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "14_collectors_choice.svg",
    "source": "14_collectors_choice.mmd",
    "title": "Why the YouTube collector today, and where POPIA applies",
    "origin": "Day 2 notebook, section 0",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "15_licensing_and_consent.svg",
    "source": "15_licensing_and_consent.mmd",
    "title": "Licence, credit, privacy and the dataset card",
    "origin": "Day 2 notebook, section 0",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "16_sharing_outputs.svg",
    "source": "16_sharing_outputs.mmd",
    "title": "What a run produces, and where it goes",
    "origin": "Day 2 notebook, section 6",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "17_token_tax_explained.svg",
    "source": "17_token_tax_explained.mmd",
    "title": "Why the lesson pays a lower token tax than Day 1",
    "origin": "Day 2 notebook, section 2",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "18_session_map.svg",
    "source": "18_session_map.mmd",
    "title": "The shape of the three-hour session",
    "origin": "Day 2 notebook, session plan",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "19_translator_architecture.svg",
    "source": "19_translator_architecture.mmd",
    "title": "The Day 1 translator: the runtime path and the data and training loop",
    "origin": "Day 1 notebook, the translator figure",
    "group": "Day 1 and Day 2"
   },
   {
    "file": "20_gemm.svg",
    "source": "20_gemm.mmd",
    "title": "Almost all of a transformer is matrix multiplication: Y = X · W and its 2mkn FLOPs",
    "origin": "Day 3 slides, lecture 1",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "21_memory_hierarchy.svg",
    "source": "21_memory_hierarchy.mmd",
    "title": "The memory hierarchy: HBM/GDDR, on-chip SRAM, registers and tensor cores",
    "origin": "Day 3 slides, lecture 1",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "22_roofline.svg",
    "source": "22_roofline.mmd",
    "title": "The roofline: compute-bound or memory-bound",
    "origin": "Day 3 slides, lecture 1",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "23_inference_memory.svg",
    "source": "23_inference_memory.mmd",
    "title": "Memory to run a model: weights, KV cache and the four precisions",
    "origin": "Day 3 slides, lecture 2",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "24_training_memory.svg",
    "source": "24_training_memory.mmd",
    "title": "Memory to train a model: the sixteen bytes per parameter, LoRA and QLoRA",
    "origin": "Day 3 slides, lecture 2",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "25_compute_model.svg",
    "source": "25_compute_model.mmd",
    "title": "Compute to train (6ND) and to generate (2N), Chinchilla and the African multiplier",
    "origin": "Day 3 slides, lecture 2",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "26_gpu_access_routes.svg",
    "source": "26_gpu_access_routes.mmd",
    "title": "The seven routes to affordable GPUs, and the efficiency that multiplies them",
    "origin": "Day 3 slides, lecture 2",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "27_training_cost_planner.svg",
    "source": "27_training_cost_planner.mmd",
    "title": "The training-cost planner, from assumptions to rand",
    "origin": "Day 3 slides, lab 3c",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "28_what_fits_where.svg",
    "source": "28_what_fits_where.mmd",
    "title": "What fits where: inference and training memory against the hardware",
    "origin": "Day 3 slides, lab 3b",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "29_scale_wall_clock.svg",
    "source": "29_scale_wall_clock.mmd",
    "title": "How long each run takes on one, eight or 6 912 H100s",
    "origin": "Day 3 slides, lab 3c",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "30_token_tax_compute_tax.svg",
    "source": "30_token_tax_compute_tax.mmd",
    "title": "The token tax as a compute tax: what an answer costs in each language",
    "origin": "Day 3 slides, lab 3c",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "31_gpu_benchmark.svg",
    "source": "31_gpu_benchmark.mmd",
    "title": "Benchmarking your GPU against the datasheet, and the MFU it reaches",
    "origin": "Day 3 slides, lab 3a",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "32_quantisation_check.svg",
    "source": "32_quantisation_check.mmd",
    "title": "The memory calculator against reality, from fp32 to 4-bit",
    "origin": "Day 3 slides, lab 3b",
    "group": "Day 3 and Day 4"
   },
   {
    "file": "33_rack_to_pod_to_campus.svg",
    "source": "33_rack_to_pod_to_campus.mmd",
    "title": "Rack to pod to campus: 100 kW per rack, 1.26 MW per pod, 10.08 MW on the campus",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "34_campus_layout.svg",
    "source": "34_campus_layout.mmd",
    "title": "The campus: eight pods and the cooling, power and solar yards",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "35_pod_interior.svg",
    "source": "35_pod_interior.mmd",
    "title": "Inside a pod: the racks around a contained hot aisle",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "36_hot_aisle_dlc.svg",
    "source": "36_hot_aisle_dlc.mmd",
    "title": "Direct-to-chip liquid: the manifolds, the glycol loop and the heat it carries",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "37_cooling_loop.svg",
    "source": "37_cooling_loop.mmd",
    "title": "Cooling: liquid first, compressors last, and the annual PUE it gives",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "38_power_architecture.svg",
    "source": "38_power_architecture.mmd",
    "title": "Power designed for load-shedding: two independent paths, BESS, diesel and solar",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "39_loadshedding_sequence.svg",
    "source": "39_loadshedding_sequence.mmd",
    "title": "The ride-through: UPS, then the BESS island, then the generators",
    "origin": "Day 4 slides, lab 4c",
    "group": "Day 5"
   },
   {
    "file": "40_siting_mcda.svg",
    "source": "40_siting_mcda.mmd",
    "title": "The QGIS multi-criteria siting and the site it chooses",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "41_highveld_physics.svg",
    "source": "41_highveld_physics.mmd",
    "title": "Highveld physics: thinner air, derated generators, and the free cooling",
    "origin": "Day 4 slides, lecture 1",
    "group": "Day 5"
   },
   {
    "file": "42_efficiency_metrics.svg",
    "source": "42_efficiency_metrics.mmd",
    "title": "How efficiency is measured: PUE, WUE and CUE, and what PUE hides",
    "origin": "Day 4 slides, lecture 2",
    "group": "Day 5"
   },
   {
    "file": "43_affordability_levers.svg",
    "source": "43_affordability_levers.mmd",
    "title": "The four levers of affordability",
    "origin": "Day 4 slides, lecture 2",
    "group": "Day 5"
   },
   {
    "file": "44_energy_model_bin_method.svg",
    "source": "44_energy_model_bin_method.mmd",
    "title": "The bin-method energy model and its what-ifs",
    "origin": "Day 4 slides, lab 4b",
    "group": "Day 5"
   },
   {
    "file": "45_gpu_hour_cost.svg",
    "source": "45_gpu_hour_cost.mmd",
    "title": "The true cost of a GPU-hour, and why utilisation is the biggest lever",
    "origin": "Day 4 slides, lab 4c",
    "group": "Day 5"
   },
   {
    "file": "46_ai_operations.svg",
    "source": "46_ai_operations.mmd",
    "title": "Operating the facility with AI",
    "origin": "Day 4 slides, lecture 2",
    "group": "Day 5"
   },
   {
    "file": "47_full_course_toolchain.svg",
    "source": "47_full_course_toolchain.mmd",
    "title": "The full course: QGIS, KiCad, FreeCAD, Godot and the applied AI labs",
    "origin": "Day 4 slides",
    "group": "Day 5"
   },
   {
    "file": "48_day4_session_map.svg",
    "source": "48_day4_session_map.mmd",
    "title": "The shape of the three-hour session",
    "origin": "Day 4 notebook, session plan",
    "group": "Day 5"
   },
   {
    "file": "49_mms_adapter_architecture.svg",
    "source": "49_mms_adapter_architecture.mmd",
    "title": "MMS: one shared base model and a small adapter per language",
    "origin": "Day 5 slides, track A",
    "group": "Day 5"
   },
   {
    "file": "50_ctc_decoding.svg",
    "source": "50_ctc_decoding.mmd",
    "title": "CTC: every 20 ms a character or a blank, then collapse",
    "origin": "Day 5 slides, track A",
    "group": "Day 5"
   },
   {
    "file": "51_error_metrics.svg",
    "source": "51_error_metrics.mmd",
    "title": "WER and CER, and why CER is fairer for isiZulu",
    "origin": "Day 5 slides, track A",
    "group": "Day 5"
   },
   {
    "file": "52_data_sources_and_licences.svg",
    "source": "52_data_sources_and_licences.mmd",
    "title": "The three data sources and their licences",
    "origin": "Day 5 notebook, section 1",
    "group": "Day 5"
   },
   {
    "file": "53_lab_pipeline.svg",
    "source": "53_lab_pipeline.mmd",
    "title": "The lab: the baseline on FLEURS, then your own voice",
    "origin": "Day 5 notebook, sections 2 and 3",
    "group": "Day 5"
   },
   {
    "file": "54_adapter_transfer_comparison.svg",
    "source": "54_adapter_transfer_comparison.mmd",
    "title": "The surprise: English and isiXhosa adapters on isiZulu speech",
    "origin": "Day 5 slides, lab A3",
    "group": "Day 5"
   },
   {
    "file": "55_new_adapter_training.svg",
    "source": "55_new_adapter_training.mmd",
    "title": "Wiping the adapter and training a new one from random weights",
    "origin": "Day 5 notebook, section 4",
    "group": "Day 5"
   },
   {
    "file": "56_ours_vs_meta.svg",
    "source": "56_ours_vs_meta.mmd",
    "title": "How close the new adapter gets to Meta's own",
    "origin": "Day 5 slides, lab A3",
    "group": "Day 5"
   },
   {
    "file": "57_track_b_lora_adaptation.svg",
    "source": "57_track_b_lora_adaptation.mmd",
    "title": "Track B: LoRA on Qwen2.5-0.5B, and what it saves",
    "origin": "Day 5 slides, track B",
    "group": "Day 5"
   },
   {
    "file": "58_track_b_before_after.svg",
    "source": "58_track_b_before_after.mmd",
    "title": "Track B: bits per character before and after LoRA, transfer and forgetting",
    "origin": "Day 5 slides, lab B3",
    "group": "Day 5"
   },
   {
    "file": "59_voice_privacy_flow.svg",
    "source": "59_voice_privacy_flow.mmd",
    "title": "Where your recordings go, and what is shared",
    "origin": "Day 5 notebook, section 3",
    "group": "Day 5"
   },
   {
    "file": "60_week_map.svg",
    "source": "60_week_map.mmd",
    "title": "The week, from the token tax to isiZulu models",
    "origin": "Day 5 notebook, wrap-up",
    "group": "Day 5"
   },
   {
    "file": "61_day5_session_map.svg",
    "source": "61_day5_session_map.mmd",
    "title": "The shape of the three-hour session",
    "origin": "Day 5 notebook, session plan",
    "group": "Day 5"
   },
   {
    "file": "62_where_to_go_next.svg",
    "source": "62_where_to_go_next.mmd",
    "title": "Where to go next after the camp",
    "origin": "Day 5 slides",
    "group": "Day 5"
   }
  ]
 },
 "method": {
  "scripts": [
   {
    "script": "build_site.py",
    "what": "Build the Camp Explorer static site from the measured data in this repository."
   },
   {
    "script": "capture_screenshots.py",
    "what": "Capture the screenshots that demonstrate the Camp Explorer in this repository."
   },
   {
    "script": "cascade_measurement.py",
    "what": "Reproduce the Day 1 cascade measurement: where does the error start?"
   },
   {
    "script": "check_hygiene.py",
    "what": "Repository hygiene checks."
   },
   {
    "script": "check_streamlit_app.py",
    "what": "Check that the Streamlit app actually runs, not just that the server starts."
   },
   {
    "script": "coverage.py",
    "what": "Coverage checker for the LLM for Africa Camp 2026 speech-to-speech translator."
   },
   {
    "script": "data_gap.py",
    "what": "Count how much text exists per language, live from the Hugging Face Hub."
   },
   {
    "script": "token_tax.py",
    "what": "Measure the token tax: how many more tokens isiZulu needs than English for the same sentences."
   },
   {
    "script": "verify_site.py",
    "what": "Check that the Camp Explorer site loads properly."
   }
  ]
 }
};
