
import os
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "http://localhost:3000"

driver = webdriver.Chrome()
wait = WebDriverWait(driver, 20)

try:
    driver.maximize_window()

    # 1. Read updated requirement title
    with open("selenium_requirement.txt", "r") as file:
        requirement_title = file.read().strip()

    print("Testing requirement:", requirement_title)

    # 2. Login
    driver.get(BASE_URL + "/login")

    wait.until(
        EC.presence_of_element_located((By.NAME, "schoolEmail"))
    ).send_keys(os.environ["UTTHAN_EMAIL"])

    driver.find_element(
        By.NAME, "password"
    ).send_keys(os.environ["UTTHAN_PASSWORD"])

    driver.find_element(
        By.CSS_SELECTOR, "button[type='submit']"
    ).click()

    wait.until(lambda d: "/login" not in d.current_url)

    print("PASS: School login successful")

    # 3. Open requirements listing
    driver.get(BASE_URL + "/requirements")

    # 4. Find the edited requirement
    requirement_link = wait.until(
        EC.element_to_be_clickable((
            By.XPATH,
            f"//a[.//*[normalize-space(text())='{requirement_title}']]"
        ))
    )

    requirement_link.click()

    wait.until(
        lambda d: requirement_title in
        d.find_element(By.TAG_NAME, "body").text
    )

    print("PASS: Requirement details page opened")

    # 5. Locate Delete form
    delete_form = wait.until(
        EC.presence_of_element_located((
            By.XPATH,
            "//form[contains(@action, '_method=DELETE')]"
        ))
    )

    print("PASS: Delete form detected")

    # 6. Locate Delete button
    delete_button = delete_form.find_element(
        By.CSS_SELECTOR, "button"
    )

    # 7. Submit Delete form
    driver.execute_script(
        "arguments[0].scrollIntoView({block:'center'});",
        delete_button
    )

    try:
        delete_button.click()
    except Exception:
        print("Normal click intercepted. Trying JavaScript click.")
        driver.execute_script(
            "arguments[0].click();",
            delete_button
        )

    # 8. Wait for redirect to requirements listing
    wait.until(
        lambda d: d.current_url.rstrip("/") == BASE_URL + "/requirements"
    )

    print("PASS: Requirement deleted successfully")

    # 9. Verify requirement no longer exists
    page_text = driver.find_element(
        By.TAG_NAME, "body"
    ).text

    assert requirement_title not in page_text

    print("PASS: Deleted requirement no longer appears in listing")

    print("\nDELETE REQUIREMENT TEST PASSED")

    # 10. Remove test title file after successful deletion
    os.remove("selenium_requirement.txt")

    print("PASS: Selenium test data cleaned up")

except Exception as e:
    print("\nDELETE REQUIREMENT TEST FAILED:", repr(e))
    print("Current URL:", driver.current_url)

    try:
        print(driver.find_element(By.TAG_NAME, "body").text[:1500])
        driver.save_screenshot("delete_requirement_failure.png")
    except Exception:
        pass

finally:
    driver.quit()
