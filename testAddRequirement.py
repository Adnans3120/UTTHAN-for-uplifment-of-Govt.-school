
import os
from datetime import date, timedelta, datetime

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select, WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import ElementClickInterceptedException

BASE_URL = "http://localhost:3000"

EMAIL = os.getenv("UTTHAN_EMAIL")
PASSWORD = os.getenv("UTTHAN_PASSWORD")

if not EMAIL or not PASSWORD:
    raise ValueError("Set UTTHAN_EMAIL and UTTHAN_PASSWORD first.")

driver = webdriver.Chrome()
wait = WebDriverWait(driver, 15)

title = "Selenium Test Requirement " + datetime.now().strftime("%Y%m%d%H%M%S")

try:
    driver.maximize_window()

    # ================= LOGIN =================

    driver.get(BASE_URL + "/login")

    wait.until(
        EC.visibility_of_element_located(
            (By.NAME, "schoolEmail")
        )
    ).send_keys(EMAIL)

    driver.find_element(
        By.NAME, "password"
    ).send_keys(PASSWORD)

    driver.find_element(
        By.CSS_SELECTOR, "form button[type='submit']"
    ).click()

    wait.until(lambda d: "/login" not in d.current_url)

    print("PASS: School login successful")

    # ================= ADD REQUIREMENT PAGE =================

    driver.get(BASE_URL + "/requirements/new")

    wait.until(
        EC.visibility_of_element_located(
            (By.NAME, "requirement[title]")
        )
    )

    print("PASS: Add Requirement page loaded")

    # ================= FILL REQUIREMENT FORM =================

    driver.find_element(
        By.NAME, "requirement[title]"
    ).send_keys(title)

    Select(
        driver.find_element(
            By.NAME, "requirement[category]"
        )
    ).select_by_value("books")

    driver.find_element(
        By.NAME, "requirement[quantity]"
    ).send_keys("10")

    Select(
        driver.find_element(
            By.NAME, "requirement[status]"
        )
    ).select_by_value("medium")

    driver.find_element(
        By.NAME, "requirement[description]"
    ).send_keys(
        "This requirement was created automatically using Selenium."
    )

    expected_date = (
        date.today() + timedelta(days=14)
    ).isoformat()

    driver.find_element(
        By.NAME, "requirement[expectedDate]"
    ).send_keys(expected_date)

    print("PASS: Requirement form filled successfully")

    # ================= SUBMIT REQUIREMENT =================

    submit_button = wait.until(
        EC.presence_of_element_located(
            (By.CSS_SELECTOR, "form button[type='submit']")
        )
    )

    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center'});",
        submit_button
    )

    try:
        wait.until(
            EC.element_to_be_clickable(
                (By.CSS_SELECTOR, "form button[type='submit']")
            )
        ).click()

    except ElementClickInterceptedException:
        print("Normal click intercepted. Trying JavaScript click.")

        driver.execute_script(
            "arguments[0].click();",
            submit_button
        )

    # ================= VERIFY REQUIREMENT =================

    wait.until(
        lambda d: title in d.find_element(
            By.TAG_NAME, "body"
        ).text
    )

    print("PASS: Requirement submitted successfully")
    print("PASS: Requirement appears in the listing")
    print("Requirement title:", title)

    # Save title for subsequent tests
    with open("selenium_requirement.txt", "w") as file:
        file.write(title)

except Exception as e:

    print("TEST FAILED:", e)
    print("Current URL:", driver.current_url)
    print("Page title:", driver.title)

    print(
        "Page text:",
        driver.find_element(
            By.TAG_NAME, "body"
        ).text[:1500]
    )

    driver.save_screenshot(
        "add_requirement_failure.png"
    )

finally:
    driver.quit()
