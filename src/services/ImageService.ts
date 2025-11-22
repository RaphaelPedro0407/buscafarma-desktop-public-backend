import fs from "fs";
import path from "path";
import UploadLocation from "../config/UploadLocation";
import { ImageTypes } from "../enums/Image/ImageTypes";
import Logger from "../config/Logger";

class ImageService {
  async getImage(fileId: string, imageType: ImageTypes): Promise<string> {
    const uploadLocation = UploadLocation.getGlobalUploadFolder();

    const typeToFolder: Record<ImageTypes, string> = {
      [ImageTypes.PROFILE]: UploadLocation.getProfileFolder(),
      [ImageTypes.PHARMACY]: UploadLocation.getPharmacyFolder(),
    };

    const baseFolder = typeToFolder[imageType];
    const searchDir = path.join(uploadLocation, baseFolder);

    try {
      await fs.promises.access(searchDir);
    } catch {
      throw new Error("O diretório de upload não existe");
    }

    const baseFileName = fileId.toLowerCase();

    const foundFilePath = await this.findFileRecursively(
      searchDir,
      baseFileName
    );

    if (!foundFilePath) {
      throw new Error("O arquivo não existe");
    }

    return foundFilePath;
  }

  async deleteImage(fileId: string, imageType: ImageTypes): Promise<boolean> {
    try {
      const imagePath = await this.getImage(fileId, imageType);
      await fs.promises.unlink(imagePath);
      return true;
    } catch (error) {
      Logger.error("Erro ao excluir imagem: ", error);
      return false;
    }
  }

  private async findFileRecursively(
    directory: string,
    fileId: string
  ): Promise<string | null> {
    const items = await fs.promises.readdir(directory);

    for (const item of items) {
      const fullPath = path.join(directory, item);
      const stats = await fs.promises.stat(fullPath);

      if (stats.isDirectory()) {
        const found = await this.findFileRecursively(fullPath, fileId);
        if (found) return found;
      } else {
        if (item.toLowerCase() === fileId.toLowerCase()) {
          return fullPath;
        }
      }
    }

    return null;
  }
}

export default new ImageService();