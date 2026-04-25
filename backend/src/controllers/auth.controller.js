const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      college,
      branch,
      graduationYear,
      company,
      jobRole
    } = req.body;

    // 1. Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // 2. Validate role
    if (!["student", "alumni"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role" });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create user object
    const userData = {
      name,
      email,
      password: hashedPassword,
      role,
      college,
      branch,
      graduationYear
    };

    // 5. If alumni → add extra fields
    if (role === "alumni") {
      userData.company = company;
      userData.jobRole = jobRole;
      userData.verified = false;
    }

    // 6. Save user
    const user = new User(userData);
    await user.save();

    // 7. Remove password before sending response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: `${role} registered successfully`,
      user: userResponse
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Create token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Store in cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "strict"
    });

    res.json({
      msg: "Login successful",
      user: {
        id: user._id,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};