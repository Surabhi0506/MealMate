-- 1. USERS TABLE

CREATE TABLE users (
    user_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('customer', 'nutritionist')),

    age INT,
    gender VARCHAR(20),
    height DECIMAL(5,2),
    weight DECIMAL(5,2),
    activity_level VARCHAR(30),
    goal VARCHAR(100),
    diet_type VARCHAR(50),
    allergies TEXT,
    likes TEXT,
    dislikes TEXT,
    preferred_cuisines TEXT,
    target_weight DECIMAL(5,2),
    goal_timeframe VARCHAR(50),
    goal_reason TEXT,
    meals_per_day VARCHAR(30),
    avoided_ingredients TEXT,
    profile_completed BOOLEAN DEFAULT FALSE,
    reset_token_hash TEXT,
    reset_token_expires TIMESTAMP,

    assigned_nutritionist_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 2. NUTRITIONIST PROFILES TABLE

CREATE TABLE nutritionist_profiles (
    nutritionist_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    specialization VARCHAR(100),
    experience_years INT,
    bio TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    CHECK (experience_years >= 0)
);


-- Nutritionist FK in Users table
ALTER TABLE users
ADD CONSTRAINT fk_assigned_nutritionist
FOREIGN KEY (assigned_nutritionist_id)
REFERENCES nutritionist_profiles(nutritionist_id);


-- 3. INGREDIENTS TABLE

CREATE TABLE ingredients (
    ingredient_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ingredient_name VARCHAR(100) UNIQUE NOT NULL
);


-- 4. RECIPES TABLE

CREATE TABLE recipes (
    recipe_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_name VARCHAR(150) NOT NULL,
    description TEXT,
    instructions TEXT,
    calories DECIMAL(8,2),
    protein DECIMAL(8,2),
    carbohydrates DECIMAL(8,2),
    fats DECIMAL(8,2),
    meal_type VARCHAR(50),
    diet_type VARCHAR(50),
    allergens TEXT,
    cuisine VARCHAR(100),
    cooking_time INT,
    difficulty VARCHAR(30),
    image_url TEXT,

    created_by INT NOT NULL,

    FOREIGN KEY (created_by)
        REFERENCES nutritionist_profiles(nutritionist_id),

    CHECK (calories >= 0),
    CHECK (protein >= 0),
    CHECK (carbohydrates >= 0),
    CHECK (fats >= 0),
    CHECK (cooking_time >= 0)
);


-- 5. RECIPE INGREDIENTS TABLE


CREATE TABLE recipe_ingredients (
    recipe_ingredient_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    quantity DECIMAL(8,2) NOT NULL,
    unit VARCHAR(30),

    FOREIGN KEY (recipe_id)
        REFERENCES recipes(recipe_id),

    FOREIGN KEY (ingredient_id)
        REFERENCES ingredients(ingredient_id),

    UNIQUE (recipe_id, ingredient_id),
    CHECK (quantity > 0)
);


-- 6. MEAL PLANS TABLE

CREATE TABLE meal_plans (
    meal_plan_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    daily_calorie_target INT,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    CHECK (end_date >= start_date),
    CHECK (daily_calorie_target > 0)
);


-- 7. MEAL PLAN ITEMS TABLE

CREATE TABLE meal_plan_items (
    meal_item_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    meal_plan_id INT NOT NULL,
    recipe_id INT NOT NULL,
    meal_date DATE NOT NULL,
    meal_type VARCHAR(50),
    planned_calories DECIMAL(8,2),
    is_switched BOOLEAN DEFAULT FALSE,

    FOREIGN KEY (meal_plan_id)
        REFERENCES meal_plans(meal_plan_id),

    FOREIGN KEY (recipe_id)
        REFERENCES recipes(recipe_id),

    CHECK (planned_calories >= 0)
);
