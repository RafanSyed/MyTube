import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";
import CORE_DB from "../index";

export type PackType = "CHANNEL_PACK" | "TOPIC_PACK";

class Pack extends Model<InferAttributes<Pack>, InferCreationAttributes<Pack>> {
  declare id: CreationOptional<string>;
  declare type: PackType;
  declare name: string;
  declare data: Record<string, any>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Pack.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    type: {
      type: DataTypes.ENUM("CHANNEL_PACK", "TOPIC_PACK"),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    data: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: CORE_DB,
    tableName: "packs",
    indexes: [{ unique: true, fields: ["type", "name"] }],
  }
);

export default Pack;
