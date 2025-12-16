# extra_tools.py

import wikipedia
import requests
from bs4 import BeautifulSoup

# Simple tool decorator replacement
def tool(name):
    def wrap(func):
        func.tool_name = name
        return func
    return wrap


@tool("Wikipedia Search Tool")
def search_wikipedia(query: str) -> str:
    """Search Wikipedia for a given query and return a summary."""
    try:
        return wikipedia.summary(query, sentences=5)
    except Exception:
        return "No Wikipedia data found."


@tool("Webpage Scraper Tool")
def scrap_webpage(url: str) -> str:
    """Scrape text content from a webpage."""
    try:
        r = requests.get(url, timeout=5)
        soup = BeautifulSoup(r.text, "html.parser")
        return soup.get_text(separator="\n")
    except Exception:
        return "Unable to scrape webpage."
