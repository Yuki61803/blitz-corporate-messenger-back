import { SECRET_KEY } from "../../server.config";
import { ChatRepository } from "./chat_repository";
import { Repository, UserCredentials, UserInstance } from "./user.types";
import { UserRepository } from "./user_repository";
import { io } from '../server';

const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const md5 = require('md5');

const transporter = nodemailer.createTransport({
  host: "smtp.mail.ru",
  port: 465,
  secure: true, 
  auth: {
    user: "mailchimppochta2025@mail.ru",
    pass: "YW78sZiZzu90Qe5caVZL",
  },
});

const USER_REPOSITORY: Repository = new UserRepository();
const CHAT_REPOSITORY: Repository = new ChatRepository();

//"Логика" пользователя
class User {
  public async register(credentials: UserCredentials): Promise<[any, string]> {
    if (credentials.authCode) {
      const user = await USER_REPOSITORY.findByField('email', credentials.email);
      const TOKEN = this.createAuthorizationToken(user);

      if (user.authCode === credentials.authCode) {
        user.emailConfirmed = 'true';
        USER_REPOSITORY.save(user);
      }

      return [user, TOKEN];
    }
    const user = await USER_REPOSITORY.save({
      ...credentials,
      password: md5(credentials.password),
    });
    const TOKEN = this.createAuthorizationToken(user);
    
    this.sendConfirmLink(user, user.email);

    return [user, TOKEN];
  }
  public async checkConfirmExistence(id: string) {
    const user = await USER_REPOSITORY.findByField('confirm_id', id);

    return user?.id !== undefined;
  }
  public async confirmAccount(confirm_id: string, phone: string) {
    try {
      const user = await USER_REPOSITORY.findByField('confirm_id', confirm_id);

      await user.update({
        emailConfirmed: 'true',
        confirm_id: '',
        phone: phone,
      });
      await user.save();
    } catch(e) {
      console.log(e);
    }
  }
  public async authorize(credentials: {email?: string, authCode?: number, password: string}, req: any): Promise<any> {
    if (credentials.email && !credentials.authCode) {
      const user = await USER_REPOSITORY.findByField('email', credentials.email);

      if (user.password !== md5(credentials.password)) return [false];
      if (!user) return [false];
      if (user?.trustedIps && user?.trustedIps?.includes(req.ip)) {
        const TOKEN = this.createAuthorizationToken(user);
  
        return [user, TOKEN];
      }

      this.sendAuthCodeByEmail(user);
      return [true];
    }
    if (credentials.authCode && credentials.email) {
      const USER = await USER_REPOSITORY.findByField('email', credentials.email);
      if (USER.trustedIps) USER.trustedIps.push(req.ip);
      if (!USER.trustedIps) USER.trustedIps = [req.ip];
      await USER_REPOSITORY.save(USER);

      //Math.floor = время в секундах. В базе данных хранится время создания кода именно в секундах.
      //Проверка того, что код создан менее 4 минут назад.
      if ((Math.floor(Date.now() / 1000)) - USER.authCode.split('|')[1] > 240) {
        return false
      } else {
        if (USER.authCode.split('|')[0] == credentials.authCode) {
          const TOKEN = this.createAuthorizationToken(USER);
  
          return [USER, TOKEN];
        } else {
          return false;
        }
      }
    }

    return false;
  }
  public async authorize_me(token: string) {
    if (!token) return;
    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      if (decoded?.id) {
        const user = await USER_REPOSITORY.findById(decoded.id);
        return user;
      }
    })
  }
  public async sendMessage(token: string, id: string, idType: string, message: string, type?: string, messageId?: string) {
    if (!token) return;
    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      if (decoded?.id && idType === 'userId') {
        const user = await USER_REPOSITORY.findById(decoded?.id);
        const targetUser = await USER_REPOSITORY.findById(id);

        CHAT_REPOSITORY.save({
          members: [user.id, targetUser.id],
          messages: [{
            id: crypto.randomUUID(),
            authorId: user.id,
            text: message,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }]
        });
      }
      if (decoded?.id && idType === 'chatId') {
        console.log(id, idType, message, type)
        const user = await USER_REPOSITORY.findById(decoded?.id);
        const chat = await CHAT_REPOSITORY.findById(id);

        if (!chat.members.includes(user.id)) return;

        if (type === 'reply') {
          chat.messages.push({
            id: crypto.randomUUID(),
            authorId: user.id,
            replyTo: messageId,
            text: message,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        } else {
          chat.messages.push({
            id: crypto.randomUUID(),
            authorId: user.id,
            text: message,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
        

        CHAT_REPOSITORY.save(chat);

        for (let userId of chat.members) {
          io.to(userId).emit('chatUpdated', {
            chatId: chat.id,
            initiator: user.id,
          });
        }
      }
    })
  }
  public async deleteMessage(token: string, chatId: string, messageId: string) {
    if (!token) return;

    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      if (decoded?.id) {
        const user = await USER_REPOSITORY.findById(decoded?.id);
        const chat = await CHAT_REPOSITORY.findById(chatId);
        
        const messageIndex = chat.messages.findIndex((message: any) => message.id == messageId);

        chat.messages.splice(messageIndex, 1);
        CHAT_REPOSITORY.save(chat);

        for (let userId of chat.members) {
          io.to(userId).emit('chatUpdated', {
            chatId: chat.id,
            initiator: user.id,
          });
        }
      }
    })
  }
  public async editMessage(token: string, chatId: string, messageId: string, message: string) {
    if (!token) return;

    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      if (decoded?.id) {
        const user = await USER_REPOSITORY.findById(decoded?.id);
        const chat = await CHAT_REPOSITORY.findById(chatId);
        
        const messageIndex = chat.messages.findIndex((message: any) => message.id == messageId);

        chat.messages[messageIndex].text = message;
        CHAT_REPOSITORY.save(chat);

        for (let userId of chat.members) {
          io.to(userId).emit('chatUpdated', {
            chatId: chat.id,
            initiator: user.id,
          });
        }
      }
    })
  }
  public async createGroup(token: string, memberIds: string[], title: string,) {
    if (!token) return;
    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      console.log(memberIds)
      if (decoded?.id) {
        const user = await USER_REPOSITORY.findById(decoded?.id);

        const chat = await CHAT_REPOSITORY.save({
          members: [...memberIds],
          type: 'group',
          title: title,
          creator: decoded.id,
          messages: [],
        });

        for (let userId of chat.members) {
          io.to(userId).emit('chatUpdated', {
            chatId: chat.id,
            initiator: user.id,
          });
        }
      }
    })
  }
  public async addGroupMember(token: string, chatId: string, members: any[]) {
    if (!token) return;
    return jwt.verify(token, SECRET_KEY, async function(err: any, decoded: UserInstance) {
      if (err) {
        console.log(err);
      }

      if (decoded?.id) {
        const user = await USER_REPOSITORY.findById(decoded?.id);
        const chat = await CHAT_REPOSITORY.findById(chatId);

        for (let member of members) {
          chat.members.push(member.id);
        }

        CHAT_REPOSITORY.save(chat);

        for (let userId of chat.members) {
          io.to(userId).emit('chatUpdated', {
            chatId: chat.id,
            initiator: user.id,
          });
        }
      }
    })
  }
  public async resetPassword(email: string) {
    const user = await USER_REPOSITORY.findByField('email', email);
    const resetPasswordId = crypto.randomUUID();

    if (user) {
      user.resetPasswordId = resetPasswordId;
      await USER_REPOSITORY.save(user);

      try {
        await transporter.sendMail({
          from: 'mailchimppochta2025@mail.ru',
          to: email,
          subject: `Мессенджер: Сброс пароля`,
          text: `Ссылка: http://192.168.1.42:5173?reset=${resetPasswordId}`,
        });
        return user;
      } catch (e) {
        console.log(e);
      }
    }
  }
  public async changePassword(resetId: string, password: string) {
    const user = await USER_REPOSITORY.findByField('resetPasswordId', resetId);

    if (user) {
      user.password = md5(password);
      user.resetPasswordId = '';
      await USER_REPOSITORY.save(user);
    }

    return user;
  }
  private async sendAuthCodeByEmail(user: any) {
    const AUTH_CODE = this.createAuthCode();
    await USER_REPOSITORY.save({
      ...user,
      authCode: AUTH_CODE,
    });

    try {
      await transporter.sendMail({
        from: 'mailchimppochta2025@mail.ru',
        to: user.email,
        subject: `Мессенджер: ${AUTH_CODE.split('|')[0]} | Код для входа`,
        text: AUTH_CODE.split('|')[0],
      });
    } catch (e) {
      console.log(e);
    }
  }
  private createAuthCode() {  
    let authCode: string | number = Math.floor(Math.random() * 10000);

    if (authCode < 1000) {
      authCode += 1000;
    }

    authCode = `${authCode}|${Math.floor(Date.now() / 1000)}`; //time in seconds
    
    return authCode;
  }
  private createAuthorizationToken(user: UserCredentials) {
    const PAYLOAD = {
      id: user.id,
      email: user.email,
      phone: user.phone,
      first_name: user.first_name,
      last_name: user.last_name,
    }
    const TOKEN = jwt.sign(PAYLOAD, SECRET_KEY, { algorithm: 'HS256' });

    return TOKEN;
  }
  private async sendConfirmLink(user: any, email: string) {
    const authCode = this.createAuthCode().split('|')[0];

    USER_REPOSITORY.save({
      ...user,
      authCode: authCode,
    })

    try {
      await transporter.sendMail({
        from: 'mailchimppochta2025@mail.ru',
        to: email,
        subject: `Мессенджер: ${authCode} | Код для подтверждения почты`,
        text: authCode,
      });
    } catch (e) {
      console.log(e);
    }
  }
}

export { User };