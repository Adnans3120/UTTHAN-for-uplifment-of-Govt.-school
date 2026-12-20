
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()

try:
    driver.maximize_window()
    driver.get("http://localhost:3000/signup")

    password = driver.find_element(By.NAME, "password")
    confirm = driver.find_element(By.NAME, "confirmPassword")

    password.send_keys("TestPass123!")
    confirm.send_keys("DifferentPass123!")

    is_valid = driver.execute_script(
        "return arguments[0].checkValidity();", confirm
    )

    if not is_valid:
        print("PASS: Mismatched passwords rejected")
    else:
        print("FAIL: Mismatched passwords accepted")

finally:
    driver.quit()
