"""Bounded polling for pages whose CSP disallows Playwright's eval-based wait."""
from time import monotonic

def wait_until(page, expression, timeout=30000):
    end = monotonic() + timeout / 1000
    while monotonic() < end:
        if page.evaluate(expression):
            return
        page.wait_for_timeout(75)
    raise TimeoutError(expression)
