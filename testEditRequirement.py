
import os
from datetime import date, timedelta

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "http://localhost:3000"

driver = webdriver.Chrome()
wait = WebDriverWait(driver, 20)

try:
    driver.maximize_window()

    # 1. Read requirement title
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

    # 4. Find requirement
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

    # 5. Open edit page
    edit_link = wait.until(
        EC.element_to_be_clickable((
            By.XPATH,
            "//a[contains(@href, '/edit')]"
        ))
    )

    edit_link.click()

    wait.until(
        EC.presence_of_element_located((
            By.XPATH,
            "//h3[contains(text(),'Edit Requirement')]"
        ))
    )

    print("PASS: Edit Requirement page opened")

    # 6. Update fields
    updated_title = requirement_title + " - Edited"

    title_field = driver.find_element(
        By.NAME, "requirement[title]"
    )
    title_field.clear()
    title_field.send_keys(updated_title)

    Select(
        driver.find_element(By.NAME, "requirement[category]")
    ).select_by_value("books")

    quantity_field = driver.find_element(
        By.NAME, "requirement[quantity]"
    )
    quantity_field.clear()
    quantity_field.send_keys("25")

    Select(
        driver.find_element(By.NAME, "requirement[status]")
    ).select_by_value("medium")

    description_field = driver.find_element(
        By.NAME, "requirement[description]"
    )
    description_field.clear()
    description_field.send_keys(
        "Updated description through Selenium automated testing."
    )

    # 7. Set expected date 7 days from today
    future_date = (date.today() + timedelta(days=7)).isoformat()

    date_field = driver.find_element(
        By.NAME, "requirement[expectedDate]"
    )

    driver.execute_script(
        """
        arguments[0].value = arguments[1];
        arguments[0].dispatchEvent(new Event('input', {bubbles:true}));
        arguments[0].dispatchEvent(new Event('change', {bubbles:true}));
        """,
        date_field,
        future_date
    )

    print("PASS: Requirement fields updated")
    print("PASS: Future expected date selected:", future_date)

    # 8. Submit update form
    update_button = driver.find_element(
        By.XPATH,
        "//button[normalize-space()='Update']"
    )

    driver.execute_script(
        "arguments[0].scrollIntoView({block:'center'});",
        update_button
    )

    try:
        update_button.click()
    except Exception:
        print("Normal click intercepted. Trying JavaScript click.")
        driver.execute_script(
            "arguments[0].click();",
            update_button
        )

    # 9. Wait for details page
    wait.until(
        lambda d: "/edit" not in d.current_url
        and "_method=PUT" not in d.current_url
    )

    wait.until(
        lambda d: updated_title in
        d.find_element(By.TAG_NAME, "body").text
    )

    print("PASS: Requirement update submitted successfully")

    # 10. Verify updated values
    page_text = driver.find_element(
        By.TAG_NAME, "body"
    ).text

    assert updated_title in page_text
    assert "25" in page_text
    assert "MEDIUM" in page_text
    assert "Updated description through Selenium automated testing." in page_text

    print("PASS: Requirement title updated")
    print("PASS: Quantity updated")
    print("PASS: Status updated")
    print("PASS: Description updated")

    # 11. Save updated title
    with open("selenium_requirement.txt", "w") as file:
        file.write(updated_title)

    print("PASS: Updated title saved")

    print("\nEDIT REQUIREMENT TEST PASSED")

except Exception as e:
    print("\nEDIT REQUIREMENT TEST FAILED:", repr(e))
    print("Current URL:", driver.current_url)

    try:
        print(driver.find_element(By.TAG_NAME, "body").text[:2000])
        driver.save_screenshot("edit_requirement_failure.png")
    except Exception:
        pass

finally:
    driver.quit()
