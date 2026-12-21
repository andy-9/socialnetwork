import React from "react";
import axios from "./axios";

export default class Uploader extends React.Component {
    constructor() {
        super();
        this.state = {
            error: false,
        };
    }

    componentDidMount() {
        var self = this;

        document
            .getElementById("uploader")
            .addEventListener("mousedown", function () {
                self.props.toggleModal();
            });
        document
            .getElementById("img-modal")
            .addEventListener("mousedown", function (e) {
                e.stopPropagation();
            });
    }

    handleChange(e) {
        const file = e.target.files[0];
        if (!file) {
            this.setState({ file: null, fileTooLarge: false, error: false });
            return;
        }
        const maxSize = 2 * 1024 * 1024;
        this.setState({
            file: file,
            fileTooLarge: file.size > maxSize,
            error: false,
        });
    }

    uploadImage() {
        var each = this;
        if (!this.state.file) {
            this.setState({ error: true });
            return;
        }
        if (this.state.fileTooLarge) {
            return;
        }
        var formData = new FormData();
        formData.append("file", this.state.file);

        axios
            .post("/imgupload", formData)
            .then(({ data }) => {
                each.props.profileImgUrl(data.userImg.img_url);
                this.closeModal();
            })
            .catch((err) => {
                this.setState({
                    error: true,
                });
                console.error(
                    "CATCH in uploader.js in axios.post uploadImage:",
                    err
                );
            });
    }

    closeModal() {
        this.props.toggleModal();
    }

    render() {
        return (
            <div id="img-modal">
                <div className="x" onClick={() => this.closeModal()}>
                    X
                </div>
                <h3 className="center">Upload your image here</h3>
                <div
                    className="choose-file center"
                    onChange={(e) => this.handleChange(e)}
                >
                    <ion-icon
                        class="icon"
                        name="cloud-upload-outline"
                    ></ion-icon>
                    <label htmlFor="file" className="label-uploader pointer">
                        Choose an image
                    </label>
                    <input
                        id="file"
                        className="input-for-file"
                        type="file"
                        name="file"
                        accept="image/*"
                    />
                </div>
                {this.state.file && (
                    <p className={`selected-file center ${this.state.fileTooLarge ? "selected-file-too-large" : ""}`}>
                        <span className="selected-file-label">Selected:</span>{" "}
                        <span className="selected-file-name">{this.state.file.name}</span>
                        <span className="selected-file-size">
                            ({(this.state.file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                    </p>
                )}
                {this.state.fileTooLarge && (
                    <p className="upload-warning center">
                        File is too large (max. 2 MB). Please choose a smaller image.
                    </p>
                )}
                {this.state.error && !this.state.fileTooLarge && (
                    <p className="upload-warning center">
                        Something went wrong. Please try again.
                    </p>
                )}
                <button
                    className="button-uploader"
                    onClick={() => this.uploadImage()}
                    disabled={!this.state.file || this.state.fileTooLarge}
                >
                    upload
                </button>
            </div>
        );
    }
}
