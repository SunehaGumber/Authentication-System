import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import auditLogModel from "../models/auditlogs.model.js";

export async function getUsers(req, res) {
  try {
    const allUsers = await userModel.find();
    return res.status(200).json({
      message: "users fetched successfully",
      allUsers,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal Server error",
    });
  }
}
export async function deleteUser(req, res) {
  const { id } = req.params;
  const admin = req.user;

  try {
    const user = await userModel.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        message: "user isn't found",
      });
    }
    await sessionModel.deleteMany({
      user: id,
    });

    const log = {
      adminId: admin._id,
      adminEmail: admin.email,
      action: "DELETE_USER",
      targetedUser: user._id,
      targetedUserEmail: user.email,
      oldValue: {
        username: user.username,
        email:user.email,
        verified: user.isVerified,
        role:user.role
      },
      newValue: {},
      eventTime:Date.now(),
    }
    await auditLogModel.create(log).catch((err) => {
      console.error("Audit Log Failed:", err);
    })

    return res.status(200).json({
      message: "user and their sessions deleted successfully!",
      log
    });
  } catch (err) {
      return res.status(500).json({
        message: "Internal Server error",
      });
  }
}

export async function changeRole(req, res) {
  const admin = req.user;
  const { id } = req.params;
  const { role } = req.body;
  try {
    const user = await userModel.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Couldn't fulfill your request",
      });
    }
    if (user.role === "admin" && req.body.role !== "admin") {
      return res.status(400).json({
        message: "you can't demote yourself",
      });
    }
    const log = await auditLogModel.create({
      adminId: admin._id,
      adminEmail: admin.email,
      targetedUser: user._id,
      action:"CHANGE_ROLE",
      targetedUserEmail: user.email,
      oldValue: {
        username: user.username,
        email:user.email,
        verified: user.isVerified,
        role:user.role
      },
      newValue: {
        username: user.username,
        email:user.email,
        verified: user.isVerified,
        role:role
      },
      eventTime:Date.now(),
    })

    user.role = role;
    await user.save();
    return res.status(200).json({
      message: "Role updated successfully!",
      user: {
        username: user.name,
        verified: user.isVerified,
        role: user.role,
      },
      log
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

export async function getActiveSessions(req, res) {
  const { id } = req.params;
  const admin = req.user;
    try {
        const sessions = await sessionModel.find({
          user: id,
          revoked: false,
        });
      const user = await userModel.findById(id);
      if (!user) {
        return res.status(400).json({
          message:"not a  legit user"
        })
      }
      const log = await auditLogModel.create({
        adminId: admin._id,
        adminEmail: admin.email,
        targetedUser: user._id,
        action:"VIEW_SESSIONS",
        targetedUserEmail: user.email,
        oldValue: sessions.map((s) => ({
          user: s.user,
          ip: s.ip,
          userAgent: s.userAgent,
          revoked:s.revoked
        })),
        newValue:{}
      })
        if (sessions.length === 0) {
          return res.status(200).json({
            message: "No active sessions",
          });
        }
        return res.status(200).json({
          message: "active sessions returned successfully!",
          sessions,
          log
        });   
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
export async function revokeAllSessions(req, res) {
  const { id } = req.params;
  const admin = req.user;
  try {
    const user = await userModel.findById(id);
        if (!user) {
          return res.status(400).json({
            message:"user not found"
          })
    }
    const previousSessions = await sessionModel.find({
      user:id
    })
        await sessionModel.updateMany(
          {
            user: id,
          },
          {
            revoked: true,
          },
          {
            new: true,
          },
        );
        
      const auditLog = await auditLogModel.create({
        adminId: admin._id,
        adminEmail: admin.email,
        action: "REVOKE_SESSIONS",
        targetedUser: user._id,
        targetedUserEmail: user.email,
        oldValue: {
          previousSessions: previousSessions.length,
          sessions: previousSessions.map(s => ({
            user: s._id,
            ip: s.ip,
            userAgent: s.userAgent,
            revoked:s.revoked,
          }))
        },
        newValue: {
          revoked: true,
          revokedAt:new Date()
        }
      })
        return res.status(200).json({
          message: "Sessions revoked successfully!",
        });
        
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
