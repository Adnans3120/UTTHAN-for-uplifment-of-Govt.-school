
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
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

    email = wait.until(
        EC.presence_of_element_located((By.NAME, "schoolEmail"))
    )

    password = driver.find_element(By.NAME, "password")

    email.send_keys(__import__("os").environ["UTTHAN_EMAIL"])
    password.send_keys(__import__("os").environ["UTTHAN_PASSWORD"])

    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

    wait.until(
        lambda d: "/login" not in d.current_url
    )

    print("PASS: School login successful")

    # 3. Open requirements listing
    driver.get(BASE_URL + "/requirements")

    # 4. Find and open our test requirement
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

    # 5. Locate comment form
    comment_box = wait.until(
        EC.presence_of_element_located((
            By.NAME, "comment[comment]"
        ))
    )

    print("PASS: Comment input field detected")

    # 6. Enter a unique test comment
    test_comment = "Selenium Test Comment 20261218001600"

    comment_box.send_keys(test_comment)

    print("PASS: Comment entered successfully")

    # 7. Submit comment
    submit_button = driver.find_element(
        By.XPATH,
        "//button[contains(normalize-space(), 'Post Comment')]"
    )

    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center'});",
        submit_button
    )

    try:
        submit_button.click()
    except Exception:
        driver.execute_script("arguments[0].click();", submit_button)

    # 8. Verify comment appears
    wait.until(
        lambda d: test_comment in
        d.find_element(By.TAG_NAME, "body").text
    )

    print("PASS: Comment submitted successfully")
    print("PASS: Comment displayed on requirement page")

    print("\nADD COMMENT TEST PASSED")

except Exception as e:
    print("\nADD COMMENT TEST FAILED:", e)
    print("Current URL:", driver.current_url)

    try:
        print(driver.find_element(By.TAG_NAME, "body").text[:1500])
        driver.save_screenshot("add_comment_failure.png")
    except Exception:
        pass

finally:
    driver.quit()
