"""
Build offline knowledge base (kb.json), normalized float16 embeddings (kb-vec.bin),
and root llms.txt from portfolio-site's existing single-source-of-truth files.

Uses local onnxruntime + tokenizers against the self-hosted Xenova/bge-small-zh-v1.5
quantized ONNX model in assets/models/bge-small-zh/.
"""
import os
import re
import json
import struct
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

ROOT = r"d:\简历及个人网站\portfolio-site"
DATA_DIR = os.path.join(ROOT, "assets", "data")
MODEL_DIR = os.path.join(ROOT, "assets", "models", "bge-small-zh")
os.makedirs(DATA_DIR, exist_ok=True)


def parse_projects_js(path):
    text = open(path, encoding="utf-8").read()
    m = re.search(r"const\s+projects\s*=\s*(\[.*\]);?\s*$", text, re.S)
    if not m:
        raise ValueError("Could not parse projects array from projects.js")
    return json.loads(m.group(1))


def parse_timeline_events(index_html_path):
    html = open(index_html_path, encoding="utf-8").read()
    events = []
    for m in re.finditer(
        r'<div class="event"><div><time>(.*?)</time><h3>(.*?)</h3><p>(.*?)</p></div>',
        html,
        re.S,
    ):
        t = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        h = re.sub(r"<[^>]+>", "", m.group(2)).strip()
        p = re.sub(r"<[^>]+>", "", m.group(3)).strip()
        events.append((t, h, p))
    return events


def build_chunks():
    profile = json.load(open(os.path.join(DATA_DIR, "profile.json"), encoding="utf-8"))
    deck = json.load(open(os.path.join(DATA_DIR, "deck.json"), encoding="utf-8"))
    projects = parse_projects_js(os.path.join(ROOT, "assets", "js", "projects.js"))
    events = parse_timeline_events(os.path.join(ROOT, "index.html"))

    chunks = []
    # 1. Profile / FAQs
    for faq in profile["faqs"]:
        chunks.append({
            "id": faq["id"],
            "type": "faq",
            "title": faq["title"],
            "text": faq["a"],
            "keywords": faq["q"],
            "href": faq["href"],
        })

    # Skills
    for sk in profile["skills"]:
        chunks.append({
            "id": f"skill-{sk['group']}",
            "type": "skill",
            "title": f"技能 · {sk['group']}",
            "text": f"Juice 在「{sk['group']}」方面涉猎：{'、'.join(sk['items'])}。",
            "keywords": " ".join(sk["items"]),
            "href": "#life",
        })

    # 2. Projects (each project split into overview + contribution + result)
    group_names = ["产品与公益", "金融科技", "AI 与创作"]
    for idx, p in enumerate(projects):
        gname = group_names[p.get("group", 0)]
        pid = p["id"]
        chunks.append({
            "id": f"proj-{pid}-lead",
            "type": "project",
            "projectIndex": idx,
            "title": f"{p['name']} · {p['title']}",
            "text": f"{p.get('lead', '')} {p.get('how', '')}".strip(),
            "keywords": f"{p['name']} {p['title']} {gname} {p.get('role','')}",
            "href": f"portfolio/index.html#{pid}",
            "badge": gname,
        })
        if p.get("contribution"):
            chunks.append({
                "id": f"proj-{pid}-role",
                "type": "project",
                "projectIndex": idx,
                "title": f"{p['name']} · 他负责的部分",
                "text": f"在「{p['name']}」（{p['role']}）中：{p['contribution']} 成果：{p.get('result','')}",
                "keywords": f"{p['name']} 负责 分工 贡献 角色 成果 {gname}",
                "href": f"portfolio/index.html#{pid}",
                "badge": p.get("role", gname),
            })

    # 3. Field notes / timeline events
    for i, (t, h, p) in enumerate(events, 1):
        chunks.append({
            "id": f"exp-{i}",
            "type": "experience",
            "title": f"{t} · {h}",
            "text": p,
            "keywords": f"经历 足迹 {h} {t}",
            "href": "#experience",
            "badge": t,
        })

    # 4. Story cards (deck)
    for i, (title, body, target) in enumerate(deck):
        href = "#top" if target == "top" else f"portfolio/index.html#{target}"
        chunks.append({
            "id": f"card-{i}",
            "type": "card",
            "title": f"档案卡 · {title}",
            "text": body,
            "keywords": f"{title} 故事 档案卡 思考",
            "href": href,
            "badge": "档案卡",
        })

    return profile, projects, events, chunks


def encode_texts(texts, model_dir):
    tok_path = os.path.join(model_dir, "tokenizer.json")
    model_path = os.path.join(model_dir, "onnx", "model_quantized.onnx")
    if not (os.path.exists(tok_path) and os.path.exists(model_path)):
        print("WARN: ONNX model not found, skipping vector export.")
        return None

    tokenizer = Tokenizer.from_file(tok_path)
    tokenizer.enable_truncation(max_length=256)
    tokenizer.enable_padding(pad_id=0, pad_token="[PAD]")

    sess = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
    input_names = {i.name for i in sess.get_inputs()}

    embs = []
    bs = 16
    for start in range(0, len(texts), bs):
        batch = texts[start:start + bs]
        encs = tokenizer.encode_batch(batch)
        ids = np.array([e.ids for e in encs], dtype=np.int64)
        mask = np.array([e.attention_mask for e in encs], dtype=np.int64)
        feed = {"input_ids": ids, "attention_mask": mask}
        if "token_type_ids" in input_names:
            feed["token_type_ids"] = np.zeros_like(ids, dtype=np.int64)
        outputs = sess.run(None, feed)
        # BGE uses CLS token pooling on last_hidden_state (outputs[0][:, 0])
        cls = outputs[0][:, 0, :].astype(np.float32)
        norms = np.linalg.norm(cls, axis=1, keepdims=True)
        norms = np.where(norms == 0, 1.0, norms)
        cls = cls / norms
        embs.append(cls)

    return np.vstack(embs).astype(np.float32)


def write_llms_txt(profile, projects, events):
    lines = [
        f"# {profile['name']} ({profile['handle']} / {profile['englishName']})",
        "",
        f"> {profile['school']} · {profile['major']}。方向：{profile['title']}。正在寻找 AI 产品 / 金融科技实习机会。",
        "",
        "## 基本信息",
        f"- 个人网站: {profile['site']}",
        f"- GitHub: {profile['github']}",
        f"- 邮箱: {profile['email']}",
        f"- AI 产品经理简历: {profile['site']}{profile['resumes']['ai']}",
        f"- 金融科技产品简历: {profile['site']}{profile['resumes']['fintech']}",
        "",
        "## 团队成绩与校园身份",
    ]
    for h in profile["honors"]:
        lines.append(f"- {h}")
    lines += ["", "## 代表作品（12 项）"]
    for p in projects:
        demo = p["links"][0][1] if p.get("links") else f"{profile['site']}portfolio/index.html#{p['id']}"
        lines.append(f"- [{p['name']}]({demo})：{p['title']}。{p.get('summary', '')}（角色：{p['role']}；{p.get('result', '')}）")
    lines += ["", "## 课堂之外的足迹"]
    for t, h, p in events:
        lines.append(f"- {t} {h}：{p}")
    lines.append("")

    out_path = os.path.join(ROOT, "llms.txt")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Wrote llms.txt ({len(lines)} lines)")


def main():
    profile, projects, events, chunks = build_chunks()
    kb_path = os.path.join(DATA_DIR, "kb.json")
    write_llms_txt(profile, projects, events)

    texts = [f"{c['title']}：{c['text']}" for c in chunks]
    vecs = encode_texts(texts, MODEL_DIR)

    meta = {
        "model": "Xenova/bge-small-zh-v1.5 (quantized)",
        "dim": int(vecs.shape[1]) if vecs is not None else 0,
        "count": len(chunks),
        "chunks": chunks,
    }
    with open(kb_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f"Wrote kb.json: {len(chunks)} chunks ({os.path.getsize(kb_path)/1024:.1f} KB)")

    if vecs is not None:
        vec_f16 = vecs.astype(np.float16)
        vec_path = os.path.join(DATA_DIR, "kb-vec.bin")
        vec_f16.tofile(vec_path)
        print(f"Wrote kb-vec.bin: shape={vec_f16.shape} dtype=float16 ({os.path.getsize(vec_path)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
