import { Request, Response } from 'express';

const logout = async (req: Request, res: Response) => {
  if (req.cookies?.jwt) {
    res.cookie('jwt', '');
    res.status(200);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      meta: {id: 0, success: true}
    });
  }
}

export default logout;