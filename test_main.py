import os, subprocess, tempfile

def test_verdicts():
    src = open(os.path.join(os.path.dirname(__file__), "main.ts")).read()
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + "/input"); os.makedirs(d + "/output")
        open(d + "/input/t.in", "wb").write(b"()\n([)]\n\nplain\n" + b"(" * 10800 + b")" * 10800 + b"\n")
        open(d + "/main.ts", "w").write(src.replace("/input", d + "/input").replace("/output", d + "/output"))
        subprocess.run(["node", d + "/main.ts"], check=True)
        assert open(d + "/output/t.out", "rb").read() == b"true\nfalse\ntrue\ntrue\ntrue\n"
