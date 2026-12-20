
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()

try:
    driver.maximize_window()
    driver.get("http://localhost:3000/login")

    email = driver.find_element(By.NAME, "schoolEmail")
    password = driver.find_element(By.NAME, "password")
    form = driver.find_element(By.TAG_NAME, "form")

    assert email.get_attribute("type") == "email"
    assert password.get_attribute("type") == "password"
    assert form.get_attribute("method").lower() == "post"
    assert form.get_attribute("action").endswith("/login")

    print("PASS: Login page loaded")
    print("PASS: Email field detected")
    print("PASS: Password field detected")
    print("PASS: Form uses POST method")
    print("PASS: Form action points to /login")

finally:
    driver.quit()

