from concurrent.futures import ThreadPoolExecutor

from .scanner import execute_scan


class ScanExecutor:
    def __init__(self, app):
        self.app = app
        self.pool = None if app.config.get("TESTING") else ThreadPoolExecutor(
            max_workers=app.config["SCAN_WORKERS"], thread_name_prefix="sqlshield-scan"
        )

    def submit(self, scan_id, cookies):
        if self.pool is None:
            return None
        return self.pool.submit(execute_scan, self.app, scan_id, cookies)

