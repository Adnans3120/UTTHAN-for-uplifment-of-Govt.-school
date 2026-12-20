
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

driver = webdriver.Chrome()
wait = WebDriverWait(driver, 10)

try:
    driver.maximize_window()

    # Test Continue as School
    driver.get("http://localhost:3000")

    wait.until(EC.element_to_be_clickable(
        (By.LINK_TEXT, "Continue as School")
    )).click()

    wait.until(EC.url_contains("/requirements/home"))
    print("PASS: Requirements page navigation")

    # Test Login
    driver.get("http://localhost:3000")

    wait.until(EC.element_to_be_clickable(
        (By.LINK_TEXT, "Login")
    )).click()

    wait.until(EC.url_contains("/login"))
    print("PASS: Login page navigation")

    # Test Register
    driver.get("http://localhost:3000")

    wait.until(EC.element_to_be_clickable(
        (By.LINK_TEXT, "Register")
    )).click()

    wait.until(EC.url_contains("/signup"))
    print("PASS: Registration page navigation")

except Exception as e:
    print("TEST FAILED:", e)

finally:
    driver.quit()
