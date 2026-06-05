const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../mock_db.json');

const getDb = () => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ users: [], activities: [] }, null, 2));
  }
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch (e) {
    return { users: [], activities: [] };
  }
};

const saveDb = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

const MockUser = {
  findOne: async (query) => {
    const db = getDb();
    let user;
    if (query.email) {
      user = db.users.find(u => u.email === query.email.toLowerCase());
    } else if (query.resetPasswordToken) {
      user = db.users.find(u => 
        u.resetPasswordToken === query.resetPasswordToken &&
        new Date(u.resetPasswordExpire) > new Date()
      );
    }

    if (user) {
      return {
        ...user,
        matchPassword: async (enteredPassword) => {
          return await bcrypt.compare(enteredPassword, user.password);
        },
        getResetPasswordToken: function() {
          const crypto = require('crypto');
          const resetToken = crypto.randomBytes(20).toString('hex');
          this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
          this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
          
          const freshDb = getDb();
          const idx = freshDb.users.findIndex(u => u._id === user._id);
          if (idx !== -1) {
            freshDb.users[idx].resetPasswordToken = this.resetPasswordToken;
            freshDb.users[idx].resetPasswordExpire = this.resetPasswordExpire;
            saveDb(freshDb);
          }
          return resetToken;
        },
        save: async function() {
          const freshDb = getDb();
          const idx = freshDb.users.findIndex(u => u._id === user._id);
          if (idx !== -1) {
            let finalPassword = this.password;
            if (this.password.length < 50) {
              const salt = await bcrypt.genSalt(10);
              finalPassword = await bcrypt.hash(this.password, salt);
            }
            freshDb.users[idx] = {
              ...freshDb.users[idx],
              password: finalPassword,
              resetPasswordToken: this.resetPasswordToken,
              resetPasswordExpire: this.resetPasswordExpire
            };
            saveDb(freshDb);
          }
          return this;
        }
      };
    }
    return null;
  },
  findById: (id) => {
    const db = getDb();
    const user = db.users.find(u => u._id === id.toString());
    const query = {
      select: () => query,
      then: (resolve) => {
        resolve(user ? { ...user } : null);
      }
    };
    return query;
  },
  create: async (userData) => {
    const db = getDb();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    const newUser = {
      _id: Math.random().toString(36).substring(2, 11),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date()
    };
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  }
};

const MockActivity = {
  find: (query) => {
    const db = getDb();
    let results = db.activities.filter(a => a.userId === query.userId.toString());
    if (query.workoutType && query.workoutType.$regex) {
      const regex = new RegExp(query.workoutType.$regex, query.workoutType.$options || 'i');
      results = results.filter(a => regex.test(a.workoutType));
    }
    if (query.date) {
      if (query.date.$gte) {
        results = results.filter(a => new Date(a.date) >= new Date(query.date.$gte));
      }
      if (query.date.$lte) {
        results = results.filter(a => new Date(a.date) <= new Date(query.date.$lte));
      }
    }

    // Return a chainable object mimicking Mongoose
    const chain = {
      sort: (sortOption) => {
        const key = Object.keys(sortOption)[0];
        const dir = sortOption[key];
        results.sort((a, b) => {
          let valA = a[key];
          let valB = b[key];
          if (key === 'date') {
            valA = new Date(valA);
            valB = new Date(valB);
          }
          if (valA < valB) return -1 * dir;
          if (valA > valB) return 1 * dir;
          return 0;
        });
        return chain;
      },
      skip: (skipNum) => {
        results = results.slice(skipNum);
        return chain;
      },
      limit: (limitNum) => {
        results = results.slice(0, limitNum);
        return results;
      }
    };
    return chain;
  },
  countDocuments: async (query) => {
    const db = getDb();
    let results = db.activities.filter(a => a.userId === query.userId.toString());
    if (query.workoutType && query.workoutType.$regex) {
      const regex = new RegExp(query.workoutType.$regex, query.workoutType.$options || 'i');
      results = results.filter(a => regex.test(a.workoutType));
    }
    if (query.date) {
      if (query.date.$gte) {
        results = results.filter(a => new Date(a.date) >= new Date(query.date.$gte));
      }
      if (query.date.$lte) {
        results = results.filter(a => new Date(a.date) <= new Date(query.date.$lte));
      }
    }
    return results.length;
  },
  findById: async (id) => {
    const db = getDb();
    const act = db.activities.find(a => a._id === id.toString());
    if (act) {
      return {
        ...act,
        deleteOne: async () => {
          const freshDb = getDb();
          freshDb.activities = freshDb.activities.filter(a => a._id !== id.toString());
          saveDb(freshDb);
          return { deletedCount: 1 };
        }
      };
    }
    return null;
  },
  create: async (activityData) => {
    const db = getDb();
    const newAct = {
      _id: Math.random().toString(36).substring(2, 11),
      ...activityData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    db.activities.push(newAct);
    saveDb(db);
    return newAct;
  },
  findByIdAndUpdate: async (id, updatedData, options) => {
    const db = getDb();
    const idx = db.activities.findIndex(a => a._id === id.toString());
    if (idx !== -1) {
      db.activities[idx] = {
        ...db.activities[idx],
        ...updatedData,
        updatedAt: new Date()
      };
      saveDb(db);
      return db.activities[idx];
    }
    return null;
  }
};

module.exports = { MockUser, MockActivity };
