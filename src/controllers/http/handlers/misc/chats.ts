import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
import { UserRepository } from '../../../../domain/user_repository';
import { ChatRepository } from '../../../../domain/chat_repository';

const USER = new User();
const USER_REPOSITORY = new UserRepository();
const CHAT_REPOSITORY = new ChatRepository();


const chats = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);

  if (user) {
    const chats = await CHAT_REPOSITORY.findManyByArrayField('members', user.id);
    let chatsFiltered: any = [];
    //temp
    for (let chat of chats) {
      let members: any = [];
      for (let memberId of chat.members) {
        const user = (await USER_REPOSITORY.findById(memberId));
        members.push({
          id: user.id,
          type: 'users',
          attributes: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatar: user.avatar,
            isOnline: user.isOnline,
          },
        });
      }

      chatsFiltered.push({
        id: chat.id,
        messages: chat.messages,
        title: chat.title,
        image: chat?.image || '',
        type: chat.type || 'dialog', //тип чата по умолчанию
        included: members,
      });
    }

    res.status(200);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      data: chatsFiltered,
    });
  } else {
    res.status(404);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      errors: [{id: 0, title: 'Токен доступа отсутствует'}]
    });
  }
}

export default chats;