# app.py
import os

import streamlit as st
from dotenv import load_dotenv
from langchain_groq import ChatGroq

from crew import EssayAgents, Essay

# Load .env if present
load_dotenv()

st.set_page_config(
    page_title="Agentic Essay Writer (Groq)",
    page_icon="🧠",
    layout="wide",
)

st.title("🧠 Agentic Essay Writer (Groq, 3 Agents)")
st.write(
    "This app uses **three AI agents** (Researcher → Writer → Editor) "
    "to generate a structured essay on any topic you enter."
)


@st.cache_resource
def init_llm() -> ChatGroq:
    """Initialise the Groq LLM client from environment variable."""
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    if not GROQ_API_KEY:
        st.error(
            "GROQ_API_KEY is not set.\n\n"
            "In PowerShell run:\n"
            '  $env:GROQ_API_KEY = "your_real_groq_key_here"\n'
            "in this terminal before `streamlit run app.py`."
        )
        st.stop()

    # ✅ USE A CURRENT GROQ MODEL (old llama3-70b-8192 was decommissioned)
    llm = ChatGroq(
        groq_api_key=GROQ_API_KEY,
        model_name="llama-3.1-8b-instant",  # <--- main fix
        temperature=0.7,
    )
    return llm


def main():
    llm = init_llm()
    agents = EssayAgents(llm=llm)

    with st.sidebar:
        st.subheader("⚙️ Settings")
        st.markdown(
            "- Model: `llama-3.1-8b-instant` on Groq\n"
            "- Pipeline: Research → Write → Edit\n"
            "- Output: Structured essay (JSON + human-readable view)"
        )

    topic = st.text_input(
        "Enter your essay topic:",
        placeholder="e.g., Impact of Artificial Intelligence on jobs",
    )

    run_button = st.button("🚀 Generate Essay", type="primary")

    if run_button:
        if not topic.strip():
            st.warning("Please enter a topic first.")
            return

        with st.spinner("Agents are working on your essay..."):
            try:
                essay: Essay = agents.run_pipeline(topic.strip())
            except Exception as e:
                st.error(
                    f"❌ An error occurred while generating the essay:\n\n{e}"
                )
                return

        st.success("✅ Essay generated successfully!")

        # Nicely formatted view
        st.subheader("📄 Essay Preview")

        st.markdown(f"## {essay.header}")
        st.markdown(essay.entry)

        for para in essay.paragraphs:
            st.markdown(f"### {para['sub_header']}")
            st.markdown(para["paragraph"])

        st.markdown("## Conclusion")
        st.markdown(essay.conclusion)

        st.markdown("## 🔍 SEO Keywords")
        st.write(", ".join(essay.seo_keywords))

        # Raw JSON (helpful for evaluation)
        with st.expander("🔧 Show raw JSON (Essay schema)"):
            st.json(essay.model_dump())


if __name__ == "__main__":
    main()
