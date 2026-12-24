# dsh-soe-decision-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,594** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soe-decision-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-soe-decision-check` राज्य के स्वामित्व वाले उद्यमों (SOE) के कार्यालयों, शासन टीमों और ऑडिट कर्मचारियों के लिए "तीन प्रमुख और एक बड़ा" (三重一大) निर्णय लेजर की जाँच हेतु एक DeepSeek Harness प्लगइन है। यह JSON या YAML लेजर (संगठन हेडर और प्रति पंक्ति एक एजेंडा मद) पढ़ता है, 8 संस्करणित नियम (`SD-001` से `SD-008`) लागू करता है और अनुपस्थित प्रस्ताव या आधार, गायब या उलटी पूर्व-परामर्श तिथियों, गायब निर्णयों या मतदान रिकॉर्ड, हेडर मेटाडेटा और डुप्लिकेट मद IDs को चिह्नित करता है।

![dsh-soe-decision-check tool result card](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **नीति प्रकृति और सीमा सूचना**: नियमसेट सामान्य कार्यालय दस्तावेज़ सं. 17 [2010] (एक नीति/शासन दस्तावेज़, न कि कानून या प्रशासनिक विनियम) का संदर्भ देता है, इसलिए सभी 8 नियम `derived-from-principle` के रूप में वर्गीकृत हैं और `warn` या `info` पर सीमित हैं (कोई `error` नियम नहीं)। मौद्रिक सीमाएँ और दायरा परिभाषाएँ प्रत्येक उद्यम के उपनियमों के अनुसार बदलती हैं; यह प्लगइन **कभी भी राशि सीमा या दायरा सूची हार्डकोड नहीं करता** (`SD-006` खाली श्रेणी सूची के साथ आता है और कॉन्फ़िगर होने तक `skipped` रिपोर्ट करता है)। यह केवल यह जाँचता है कि लेजर में प्रक्रियात्मक रिकॉर्ड मौजूद हैं या नहीं—न कि पूर्व-परामर्श सारगर्भित था, कोरम पूरा हुआ या निर्णय अनुपालन में थे।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-soe-decision-check
   ```

2. इसे अपने प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट `rules/soe-decision-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-soe-decision-check
         name: dsh-soe-decision-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल नमूना चलाएँ:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   नमूना (`samples/quickstart/input/SD-001-unsafe.json`) चलाने पर `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 1` (`SD-006` अनकॉन्फ़िगर) आउटपुट मिलता है।

![dsh-soe-decision-check quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए: `dsh plugin --profile <name> remove dsh-soe-decision-check`।

## मुख्य क्षमताएँ

- **तीन-चरणीय प्रक्रियात्मक जाँच**: बैठक-पूर्व रिकॉर्ड (प्रस्ताव या आधार `SD-001`, पूर्व-परामर्श तिथि `SD-002`), विचार-विमर्श कालक्रम (`consultedAt <= meetingAt` `SD-003`), और निर्णय रिकॉर्ड (निर्णय `SD-004`, निर्णय होने पर मतदान परिणाम `SD-005`) को कवर करता है।
- **हेडर, श्रेणी और ID अखंडता**: संगठन और निर्णय निकाय हेडर (`SD-007`), अद्वितीय `matterNo` (`SD-008`), और वैकल्पिक संस्थागत श्रेणी एनम (`SD-006`, डिफ़ॉल्ट रूप से स्किप) जाँचता है।
- **फ़ेल-क्लोज़्ड और स्पष्ट स्किप रिपोर्टिंग**: गायब इनपुट, पार्स विफलता या गायब नियमसेट पथ पर त्रुटि फेंकता है; अनकॉन्फ़िगर या गैर-लागू नियम स्पष्ट कारणों के साथ `skipped` में सूचीबद्ध होते हैं।
- **डेटा-संचालित नियमसेट**: सभी 8 नियम `rules/soe-decision-check.yaml` में रहते हैं और सत्यापन नोट्स `rules/evidence/` में हैं।

## कार्यप्रणाली

![dsh-soe-decision-check flow diagram](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` मूल कॉलम लेबल सुरक्षित रखते हुए मेमोरी में JSON या YAML लेजर को सामान्यीकृत करता है, लोड समय पर नियमसेट के उद्धरण और गंभीरता सीमा सत्यापित करता है, और स्रोत फ़ाइल को बदले बिना Markdown रिपोर्ट तथा संरचित `reportJson` आउटपुट देता है।

## कमांड, टूल्स और UI

यह प्लगइन 1 केवल-पठन टूल पंजीकृत करता है और कोई स्लैश कमांड, CLI सबकमांड या वेब रूट नहीं जोड़ता:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `soe_decision_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | SOE निर्णय लेजर के प्रक्रियात्मक रिकॉर्ड का ऑडिट करता है और निष्कर्ष, स्किप नियम तथा संरचित JSON लौटाता है |

## कॉन्फ़िगरेशन

`cordis.yml` में 5 वैकल्पिक कुंजियों (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) के साथ तुरंत काम करता है:

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Using internal governance bylaws Article 12
```

संपूर्ण कॉन्फ़िगरेशन कुंजियों, नियम-स्तरीय पैरामीटर (`conditionValues`, `values`, `fields`) और सभी 8 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` घोषित करता है; कभी नेटवर्क कॉल नहीं करता, बाहरी मॉडल कॉल नहीं करता और डिस्क पर नहीं लिखता।
- **कोई हार्डकोडेड सीमा नहीं**: मौद्रिक सीमा या दायरा सूची हार्डकोड नहीं करता; उद्यम उपनियमों के अनुसार `SD-006` `values` कॉन्फ़िगर करें।
- **कोरम/मत अनुपात गणित नहीं**: `SD-005` केवल यह जाँचता है कि मतदान परिणाम दर्ज है, न कि अनुपात उपनियमों के अनुरूप थे।
- **सीधी तिथि तुलना**: टाइमज़ोन रूपांतरण के बिना इनपुट तिथि स्ट्रिंग की सीधे तुलना करता है।

## संगतता

| मद | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| पैकेज प्रबंधक | `pnpm@11.7.0` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM, शून्य नेटिव बाइंडिंग; `native` और `ptc` मोड समर्थित |

## विस्तार और उन्नत उपयोग

- **उद्यम श्रेणी सूचियाँ कॉन्फ़िगर करें**: `rules/soe-decision-check.yaml` कॉपी करें, `SD-006` `values` भरें और `rulesFile` को अपनी कस्टम फ़ाइल पर इंगित करें।
- **पूर्व-परामर्श संकेतक कस्टमाइज़ करें**: अपने लेजर के कस्टम शब्दों को `SD-002` `conditionValues` में जोड़ें।

## सामान्य प्रश्न

**क्विकस्टार्ट नमूने में `SD-006` `skipped` में क्यों है?**
उद्यम निर्णय श्रेणियाँ संगठन के अनुसार अलग होती हैं, इसलिए `SD-006` खाली `values` सूची के साथ आता है और कॉन्फ़िगर होने तक स्पष्ट रूप से `skipped` रिपोर्ट करता है।

**यदि एक ही विषय की कई बैठकों में समीक्षा हो तो क्या करें?**
एक ही नंबर दोहराने के बजाय `matterNo` में बैठक सत्र शामिल करें ताकि `SD-008` डुप्लिकेट ID चिह्नित न करे।

**क्या बैठक के ही दिन पूर्व-परामर्श तिथि `SD-003` ट्रिगर करती है?**
नहीं। एक ही दिन की तिथियों को बैठक तिथि के बाद नहीं माना जाता।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-soe-decision-check` केवल `tools` इंजेक्ट करता है, एक एकल टूल (`soe_decision_check`) पंजीकृत करता है और कोई सेवा कुंजी, UI स्लॉट या इवेंट लिसनर नहीं जोड़ता। संपूर्ण PerryLink प्लगइन परिवार कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
