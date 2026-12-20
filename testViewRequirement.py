
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "http://localhost:3000"

driver = webdriver.Chrome()
wait = WebDriverWait(driver, 15)

try:
    driver.maximize_window()

    # 1. Read the requirement title created in the previous test
    with open("selenium_requirement.txt", "r") as file:
        requirement_title = file.read().strip()

    print("Testing requirement:", requirement_title)

    # 2. Open requirements listing
    driver.get(BASE_URL + "/requirements")

    wait.until(
        EC.presence_of_element_located((By.TAG_NAME, "body"))
    )

    print("PASS: Requirements listing page loaded")

    # 3. Find the exact requirement card
    requirement_card = wait.until(
        EC.presence_of_element_located(
            (
                By.XPATH,
                f"//a[contains(@class,'text-decoration-none')][.//*[normalize-space(text())='{requirement_title}']]"
            )
        )
    )

    print("PASS: Test requirement found in listing")

    # 4. Click the requirement card
    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center'});",
        requirement_card
    )

    requirement_card.click()

    # 5. Verify requirement details page
    wait.until(
        lambda d: requirement_title in
        d.find_element(By.TAG_NAME, "body").text
    )

    page_text = driver.find_element(
        By.TAG_NAME, "body"
    ).text

    assert "School Details" in page_text
    assert "Comments" in page_text
    assert "Expected By:" in page_text
    assert "Posted On:" in page_text

    print("PASS: Requirement title displayed")
    print("PASS: School details displayed")
    print("PASS: Comments section displayed")
    print("PASS: Requirement dates displayed")

    # 6. Verify map container
    map_element = wait.until(
        EC.presence_of_element_located((By.ID, "map"))
    )

    assert map_element is not None

    print("PASS: Map container detected")

    print("\nVIEW REQUIREMENT TEST PASSED")

except Exception as e:

    print("\nVIEW REQUIREMENT TEST FAILED:", e)
    print("Current URL:", driver.current_url)

    print(
        driver.find_element(By.TAG_NAME, "body").text[:1500]
    )

    driver.save_screenshot("view_requirement_failure.png")

finally:
    driver.quit()
