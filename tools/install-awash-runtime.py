#!/usr/bin/env python3
"""Install a pinned, redistributable copy of the original AWASH runtime."""
import pathlib, subprocess, tempfile, shutil
ROOT=pathlib.Path(__file__).resolve().parents[1]
PIN="f42ab5db0ef2f109aec7ee1d50042b52f629cfee"
REPO="https://github.com/cunsesjh/yanyu_ios_guanxing.git"
FILES="""web/shared/awash-browser-worker.js
web/shared/awash-browser-checkpoint-worker.js
web/shared/sequence_rules.js
web/shared/data.js
web/shared/born_talent_data.js
web/shared/battle_talent_data.js
web/shared/life_hedao_data.js
web/shared/extra_attr_data.js
web/shared/equip_data.js
web/shared/kongfu_data.js
web/role/role.js
web/shared/wash_role_context.js
web/shared/wash_route_engine.js
web/shared/wash_source_engine.js
awash/sequence.js
awash/wash_search_core.js
awash/wash_fixed_chain.js
awash/infinite_seed_frontier.js
awash/initial_route_engine/data.js
awash/initial_route_engine/wasm_data.js
awash/initial_route_engine/core_glue.js""".splitlines()
def main():
    with tempfile.TemporaryDirectory() as tmp:
        src=pathlib.Path(tmp)
        subprocess.run(["git","init","-q",tmp],check=True)
        subprocess.run(["git","-C",tmp,"fetch","--depth=1",REPO,PIN],check=True)
        subprocess.run(["git","-C",tmp,"checkout","--detach","FETCH_HEAD"],check=True)
        assert subprocess.check_output(["git","-C",tmp,"rev-parse","HEAD"],text=True).strip()==PIN
        dest=ROOT/"vendor"/"awash"
        # The upstream published layout places awash/ beside shared/ under web/.
        for filename in FILES:
            target=dest/(filename if filename.startswith("web/") else "web/"+filename)
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(src/filename,target)
        # Korean-target extension: upstream source rejects all non-purple
        # goals. Keep the original search mechanics; allow valid grades 1..4
        # so the local mixed worker can use original transitions and replay.
        core=dest/"web/awash/wash_search_core.js"
        original=core.read_text(encoding="utf-8")
        guard="            if (!adapter.knownTalent(id) || adapter.quality(id) !== 4) {"
        changed="""            // Korean simulator extension: any available washable talent is a
            // legal goal (purple, green, blue or mixed); the original search
            // engine still owns transitions, locks and exchange mechanics.
            if (!adapter.knownTalent(id) || adapter.quality(id) < 1
                || adapter.quality(id) > 4) {"""
        if original.count(guard)!=1:
            raise RuntimeError("Pinned upstream guard moved; manually review mixed support")
        original=original.replace(guard,changed)
        original=original.replace("'unknown-or-non-purple-target:' + id",
            "'unknown-or-invalid-target:' + id")
        core.write_text(original,encoding="utf-8")
        print("Installed",len(FILES),"AWASH runtime files from",PIN,
            "with Korean mixed-goal source extension")
if __name__=="__main__":
    main()
