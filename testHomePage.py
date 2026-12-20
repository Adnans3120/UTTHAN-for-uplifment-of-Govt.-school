
from selenium import webdriver
from selenium.webdriver.common.by import By
import time

# Launch Chrome
driver = webdriver.Chrome()

try:
    # Open UTTHAN locally
    driver.get("http://localhost:3000")

    # Maximize browser
    driver.maximize_window()

    print("Page Title:", driver.title)
    print("Current URL:", driver.current_url)

    # Check whether the page loaded
    assert driver.title != "", "Page title is empty!"

    print("TEST PASSED: UTTHAN homepage loaded successfully.")

except Exception as e:
    print("TEST FAILED:", e)

finally:
    time.sleep(3)
    driver.quit()
